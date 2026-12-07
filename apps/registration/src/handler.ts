/**
 * Request handling for the registration API. Processing order (docs/15 §3):
 * route → method → CORS preflight → registration open? → configuration → Origin →
 * rate limits → content type → body size → JSON → schema → honeypot → Turnstile → store.
 * Nothing about the request is stored or logged before it passes every check.
 */
import { parseConfig, type Config, type Env } from './config.ts';
import {
  MAX_BODY_BYTES,
  parseRegistration,
  REGISTRATION_PATH,
  type FieldErrors,
} from './contract.ts';
import { log, logError } from './log.ts';
import {
  processOutbox,
  simulatedProvider,
  type NotificationMessage,
  type NotificationProvider,
} from './notifications.ts';
import {
  bindingLimiter,
  clientKey,
  ENDPOINT_KEY,
  memoryLimiter,
  type Limiter,
} from './rate-limit.ts';
import { storeRegistration } from './repository.ts';
import { purgeExpired } from './retention.ts';
import {
  createLiveVerifier,
  createSimulatedVerifier,
  isServiceFailure,
  type Verifier,
} from './verification.ts';

export interface ExecutionContextLike {
  waitUntil(promise: Promise<unknown>): void;
}

/** Per-isolate state used only by the local simulations. */
export interface LocalState {
  usedTokens: Set<string>;
  limiterState: Map<string, { count: number; windowStart: number }>;
  sentMessages?: NotificationMessage[];
}

export interface Deps {
  now: () => Date;
  randomId: () => string;
  random: () => number;
  fetch: typeof fetch;
  local: LocalState;
  /** Tests may substitute a provider (for example one that fails). */
  provider?: NotificationProvider;
}

const SECURITY_HEADERS: Record<string, string> = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
  'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'",
};

type ErrorCode =
  | 'invalid_request'
  | 'validation_failed'
  | 'forbidden_origin'
  | 'verification_failed'
  | 'registration_closed'
  | 'not_found'
  | 'method_not_allowed'
  | 'payload_too_large'
  | 'unsupported_media_type'
  | 'rate_limited'
  | 'temporarily_unavailable';

function respond(
  status: number,
  body: unknown,
  cors: string | null,
  extra: Record<string, string> = {},
): Response {
  const headers = new Headers({ ...SECURITY_HEADERS, ...extra });
  if (cors) {
    headers.set('Access-Control-Allow-Origin', cors);
    headers.set('Vary', 'Origin');
  }
  return new Response(body === null ? null : JSON.stringify(body), { status, headers });
}

function fail(
  status: number,
  error: ErrorCode,
  cors: string | null,
  extra: Record<string, string> = {},
) {
  return respond(status, { ok: false, error }, cors, extra);
}

const accepted = (cors: string | null) => respond(202, { ok: true, status: 'received' }, cors);

/** CORS is answered only for origins on the configured allow-list. */
function allowedOrigin(env: Env, request: Request): string | null {
  const origin = request.headers.get('Origin');
  if (!origin) return null;
  const allowed = (env.ALLOWED_ORIGINS ?? '').split(',').map((o) => o.trim());
  return allowed.includes(origin) ? origin : null;
}

async function readBody(request: Request): Promise<string | 'too_large'> {
  const declared = request.headers.get('Content-Length');
  if (declared && Number(declared) > MAX_BODY_BYTES) return 'too_large';
  if (!request.body) return '';
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > MAX_BODY_BYTES) {
      await reader.cancel();
      return 'too_large';
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
}

export function servicesFor(config: Config, deps: Deps) {
  const verifier: Verifier =
    config.turnstile.mode === 'simulated'
      ? createSimulatedVerifier(deps.local.usedTokens)
      : createLiveVerifier({
          secret: config.turnstile.secret,
          expectedHostnames: config.turnstile.expectedHostnames,
          expectedAction: config.turnstile.expectedAction,
          fetch: deps.fetch,
          now: deps.now,
          randomId: deps.randomId,
        });
  const limiters: { client: Limiter; endpoint: Limiter } =
    config.rateLimit.kind === 'binding'
      ? {
          client: bindingLimiter(config.rateLimit.client),
          endpoint: bindingLimiter(config.rateLimit.endpoint),
        }
      : {
          client: memoryLimiter(deps.local.limiterState, config.rateLimit.perMinute, 60_000, () =>
            deps.now().getTime(),
          ),
          endpoint: memoryLimiter(
            deps.local.limiterState,
            config.rateLimit.perMinute * 20,
            60_000,
            () => deps.now().getTime(),
          ),
        };
  const provider =
    deps.provider ??
    simulatedProvider({
      simulateFailure: config.notify.simulateFailure,
      ...(deps.local.sentMessages ? { sink: deps.local.sentMessages } : {}),
    });
  return { verifier, limiters, provider };
}

export async function handleRequest(
  request: Request,
  env: Env,
  ctx: ExecutionContextLike,
  deps: Deps,
): Promise<Response> {
  const cors = allowedOrigin(env, request);
  try {
    const url = new URL(request.url);
    if (url.pathname !== REGISTRATION_PATH) return fail(404, 'not_found', cors);

    if (request.method === 'OPTIONS') {
      if (!cors) return fail(403, 'forbidden_origin', null);
      return respond(204, null, cors, {
        'Access-Control-Allow-Methods': 'POST',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Access-Control-Max-Age': '600',
      });
    }
    if (request.method !== 'POST')
      return fail(405, 'method_not_allowed', cors, { Allow: 'POST, OPTIONS' });

    // Closed registration is answered before anything is read (D109, D110).
    if (env.REGISTRATION_OPEN !== 'true') return fail(403, 'registration_closed', cors);

    const parsed = parseConfig(env);
    if (!parsed.ok) {
      log('config_invalid', { problems: parsed.problems.join(',') });
      return fail(503, 'temporarily_unavailable', cors, { 'Retry-After': '300' });
    }
    const config = parsed.config;

    if (!cors || !config.allowedOrigins.includes(cors)) return fail(403, 'forbidden_origin', null);

    const services = servicesFor(config, deps);
    if (
      !(await services.limiters.endpoint.allow(ENDPOINT_KEY)) ||
      !(await services.limiters.client.allow(await clientKey(request)))
    )
      return fail(429, 'rate_limited', cors, { 'Retry-After': '60' });

    const contentType = request.headers.get('Content-Type') ?? '';
    if (!/^application\/json\s*(;\s*charset=utf-8\s*)?$/i.test(contentType))
      return fail(415, 'unsupported_media_type', cors);

    let raw: string | 'too_large';
    try {
      raw = await readBody(request);
    } catch {
      return fail(400, 'invalid_request', cors); // unreadable stream or invalid UTF-8
    }
    if (raw === 'too_large') return fail(413, 'payload_too_large', cors);

    let body: unknown;
    try {
      body = JSON.parse(raw);
    } catch {
      return fail(400, 'invalid_request', cors);
    }

    const result = parseRegistration(body, {
      noticeVersion: config.privacy.noticeVersion,
      formVersion: config.formVersion,
    });
    if (result.kind === 'invalid_request') return fail(400, 'invalid_request', cors);
    if (result.kind === 'validation_failed') {
      const fields: FieldErrors = result.fields;
      return respond(400, { ok: false, error: 'validation_failed', fields }, cors);
    }
    const input = result.input;

    // Automated submissions that fill the hidden field get the normal answer and are not stored.
    if (input.honeypotFilled) {
      log('honeypot_triggered');
      return accepted(cors);
    }

    const verification = await services.verifier.verify(input.turnstileToken);
    if (!verification.ok) {
      log('verification_rejected', { reason: verification.reason });
      if (isServiceFailure(verification.reason))
        return fail(503, 'temporarily_unavailable', cors, { 'Retry-After': '120' });
      return fail(403, 'verification_failed', cors);
    }

    const registrationId = deps.randomId();
    const outboxId = deps.randomId();
    let outcome: 'created' | 'existing';
    try {
      outcome = await storeRegistration(config.db, input, {
        registrationId,
        outboxId,
        now: deps.now().toISOString(),
        consentWordingVersion: config.privacy.consentWordingVersion,
      });
    } catch (error) {
      logError('registration_store_failed', error);
      return fail(503, 'temporarily_unavailable', cors, { 'Retry-After': '120' });
    }

    // New and repeat registrations get the same response (D57). Only new ones are logged and
    // notified; repeat submissions are not logged at all (D124).
    if (outcome === 'created') {
      log('registration_created', { reference: registrationId });
      ctx.waitUntil(
        processOutbox(config.db, services.provider, config.notify, deps, outboxId).catch(
          (error: unknown) => logError('notification_immediate_attempt_failed', error),
        ),
      );
    }
    return accepted(cors);
  } catch (error) {
    logError('unhandled_error', error);
    return fail(503, 'temporarily_unavailable', cors, { 'Retry-After': '120' });
  }
}

/** Cron Trigger: retry due notifications, then apply the (provisional) retention periods. */
export async function handleScheduled(env: Env, deps: Deps): Promise<void> {
  const parsed = parseConfig(env);
  if (!parsed.ok) {
    log('scheduled_skipped_config_invalid', { problems: parsed.problems.join(',') });
    return;
  }
  const config = parsed.config;
  const { provider } = servicesFor(config, deps);
  try {
    const summary = await processOutbox(config.db, provider, config.notify, deps);
    log('outbox_processed', { ...summary });
  } catch (error) {
    logError('outbox_processing_failed', error);
  }
  try {
    const purged = await purgeExpired(config.db, deps.now(), config.retention);
    log('retention_applied', purged);
  } catch (error) {
    logError('retention_failed', error);
  }
}

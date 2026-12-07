/**
 * Environment configuration (docs/15 §6). Every value is validated before a registration is
 * processed; any problem makes the endpoint fail closed (503) rather than run half-configured.
 */
import type { Db } from './db.ts';

export interface RateLimitBinding {
  limit(options: { key: string }): Promise<{ success: boolean }>;
}

/** Bindings and variables as Wrangler provides them (all variables arrive as strings). */
export interface Env {
  DB?: Db;
  CLIENT_RATE_LIMITER?: RateLimitBinding;
  ENDPOINT_RATE_LIMITER?: RateLimitBinding;
  ENVIRONMENT?: string;
  REGISTRATION_OPEN?: string;
  ALLOWED_ORIGINS?: string;
  TURNSTILE_MODE?: string;
  TURNSTILE_SECRET_KEY?: string;
  TURNSTILE_EXPECTED_HOSTNAMES?: string;
  TURNSTILE_ACTION?: string;
  PRIVACY_NOTICE_VERSION?: string;
  CONSENT_WORDING_VERSION?: string;
  PRIVACY_DECISIONS_APPROVED?: string;
  FORM_VERSION?: string;
  NOTIFY_PROVIDER?: string;
  NOTIFY_RECIPIENT?: string;
  NOTIFY_MAX_ATTEMPTS?: string;
  NOTIFY_BACKOFF_BASE_SECONDS?: string;
  NOTIFY_BACKOFF_MAX_SECONDS?: string;
  NOTIFY_LEASE_SECONDS?: string;
  NOTIFY_BATCH_SIZE?: string;
  NOTIFY_SIMULATE_FAILURE?: string;
  RETENTION_REGISTRATION_DAYS?: string;
  RETENTION_NOTIFICATION_DAYS?: string;
  LOCAL_RATE_LIMIT_PER_MINUTE?: string;
}

export type Environment = 'local' | 'staging' | 'production';

export interface Config {
  environment: Environment;
  db: Db;
  registrationOpen: boolean;
  allowedOrigins: string[];
  turnstile:
    | { mode: 'simulated'; expectedAction: string }
    | { mode: 'live'; secret: string; expectedHostnames: string[]; expectedAction: string };
  privacy: { noticeVersion: string; consentWordingVersion: string; decisionsApproved: boolean };
  formVersion: string;
  notify: {
    provider: 'simulated';
    recipient: string;
    simulateFailure: 'none' | 'always';
    maxAttempts: number;
    backoffBaseSeconds: number;
    backoffMaxSeconds: number;
    leaseSeconds: number;
    batchSize: number;
  };
  retention: { registrationDays: number; notificationDays: number };
  rateLimit:
    | { kind: 'binding'; client: RateLimitBinding; endpoint: RateLimitBinding }
    | { kind: 'memory'; perMinute: number };
}

export type ConfigResult = { ok: true; config: Config } | { ok: false; problems: string[] };

/** Cloudflare's published dummy secrets (always pass / always fail / already spent). */
const TURNSTILE_DUMMY_SECRET = /^[123]x0{31}AA$/;

function int(value: string | undefined, min: number, max: number): number | null {
  if (value === undefined || !/^\d+$/.test(value)) return null;
  const n = Number(value);
  return n >= min && n <= max ? n : null;
}

function list(value: string | undefined): string[] {
  return (value ?? '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

function originAllowedFor(environment: Environment, origin: string): boolean {
  let url: URL;
  try {
    url = new URL(origin);
  } catch {
    return false;
  }
  if (url.origin !== origin) return false; // no paths, trailing slashes or credentials
  const local = url.hostname === 'localhost' || url.hostname === '127.0.0.1';
  if (environment === 'local') return local;
  return url.protocol === 'https:' && !local;
}

export function parseConfig(env: Env): ConfigResult {
  const problems: string[] = [];
  const environment = env.ENVIRONMENT;
  // Unfilled template values (REPLACE_WITH_…) must never be mistaken for real configuration.
  if (Object.values(env).some((v) => typeof v === 'string' && v.includes('REPLACE_WITH_')))
    problems.push('placeholder_value');
  if (environment !== 'local' && environment !== 'staging' && environment !== 'production')
    return { ok: false, problems: ['environment_unknown'] };

  if (!env.DB) problems.push('db_binding_missing');
  if (env.REGISTRATION_OPEN !== 'true' && env.REGISTRATION_OPEN !== 'false')
    problems.push('registration_open_invalid');

  const allowedOrigins = list(env.ALLOWED_ORIGINS);
  if (allowedOrigins.length === 0) problems.push('allowed_origins_missing');
  if (allowedOrigins.some((origin) => !originAllowedFor(environment, origin)))
    problems.push('allowed_origins_invalid_for_environment');

  const expectedAction = env.TURNSTILE_ACTION ?? '';
  if (!/^[a-z0-9_-]{1,32}$/.test(expectedAction)) problems.push('turnstile_action_invalid');
  let turnstile: Config['turnstile'] | null = null;
  if (env.TURNSTILE_MODE === 'simulated') {
    // Simulated verification can never be enabled outside local development.
    if (environment !== 'local') problems.push('turnstile_simulated_outside_local');
    else turnstile = { mode: 'simulated', expectedAction };
  } else if (env.TURNSTILE_MODE === 'live') {
    const secret = env.TURNSTILE_SECRET_KEY ?? '';
    const expectedHostnames = list(env.TURNSTILE_EXPECTED_HOSTNAMES);
    if (!secret) problems.push('turnstile_secret_missing');
    if (environment === 'production' && TURNSTILE_DUMMY_SECRET.test(secret))
      problems.push('turnstile_test_secret_in_production');
    if (expectedHostnames.length === 0) problems.push('turnstile_hostnames_missing');
    turnstile = { mode: 'live', secret, expectedHostnames, expectedAction };
  } else problems.push('turnstile_mode_invalid');

  const noticeVersion = env.PRIVACY_NOTICE_VERSION ?? '';
  const consentWordingVersion = env.CONSENT_WORDING_VERSION ?? '';
  if (!/^[a-z0-9.-]{1,40}$/.test(noticeVersion)) problems.push('privacy_notice_version_invalid');
  if (!/^[a-z0-9.-]{1,40}$/.test(consentWordingVersion))
    problems.push('consent_wording_version_invalid');
  const decisionsApproved = env.PRIVACY_DECISIONS_APPROVED === 'true';
  // Live processing needs the privacy decisions in docs/15 §10 to be approved first.
  if (environment === 'production' && !decisionsApproved)
    problems.push('privacy_decisions_not_approved');

  const formVersion = env.FORM_VERSION ?? '';
  if (!/^[a-z0-9.-]{1,20}$/.test(formVersion)) problems.push('form_version_invalid');

  // Only a simulated provider exists in WP-07A; a real one is selected and approved in WP-07B.
  if (env.NOTIFY_PROVIDER !== 'simulated') problems.push('notify_provider_unsupported');
  else if (environment === 'production') problems.push('notify_simulated_in_production');
  const recipient = env.NOTIFY_RECIPIENT ?? '';
  if (!recipient) problems.push('notify_recipient_missing');
  const simulateFailure = env.NOTIFY_SIMULATE_FAILURE ?? 'none';
  if (simulateFailure !== 'none' && simulateFailure !== 'always')
    problems.push('notify_simulate_failure_invalid');
  if (simulateFailure !== 'none' && environment !== 'local')
    problems.push('notify_failure_injection_outside_local');
  const maxAttempts = int(env.NOTIFY_MAX_ATTEMPTS, 1, 20);
  const backoffBaseSeconds = int(env.NOTIFY_BACKOFF_BASE_SECONDS, 1, 86400);
  const backoffMaxSeconds = int(env.NOTIFY_BACKOFF_MAX_SECONDS, 1, 604800);
  const leaseSeconds = int(env.NOTIFY_LEASE_SECONDS, 10, 3600);
  const batchSize = int(env.NOTIFY_BATCH_SIZE, 1, 100);
  if (maxAttempts === null) problems.push('notify_max_attempts_invalid');
  if (backoffBaseSeconds === null) problems.push('notify_backoff_base_invalid');
  if (backoffMaxSeconds === null) problems.push('notify_backoff_max_invalid');
  if (leaseSeconds === null) problems.push('notify_lease_invalid');
  if (batchSize === null) problems.push('notify_batch_size_invalid');

  // Provisional values only: final retention periods await the privacy review (docs/15 §10).
  const registrationDays = int(env.RETENTION_REGISTRATION_DAYS, 1, 3650);
  const notificationDays = int(env.RETENTION_NOTIFICATION_DAYS, 1, 3650);
  if (registrationDays === null) problems.push('retention_registration_days_invalid');
  if (notificationDays === null) problems.push('retention_notification_days_invalid');

  let rateLimit: Config['rateLimit'] | null = null;
  if (env.CLIENT_RATE_LIMITER && env.ENDPOINT_RATE_LIMITER) {
    rateLimit = {
      kind: 'binding',
      client: env.CLIENT_RATE_LIMITER,
      endpoint: env.ENDPOINT_RATE_LIMITER,
    };
  } else if (environment === 'local') {
    // In-memory fallback for unit tests only: per-isolate, not distributed (docs/15 §7).
    const perMinute = int(env.LOCAL_RATE_LIMIT_PER_MINUTE ?? '10', 1, 1000);
    if (perMinute === null) problems.push('local_rate_limit_invalid');
    else rateLimit = { kind: 'memory', perMinute };
  } else problems.push('rate_limit_bindings_missing');

  if (problems.length > 0 || !turnstile || !rateLimit || !env.DB) return { ok: false, problems };
  return {
    ok: true,
    config: {
      environment,
      db: env.DB,
      registrationOpen: env.REGISTRATION_OPEN === 'true',
      allowedOrigins,
      turnstile,
      privacy: { noticeVersion, consentWordingVersion, decisionsApproved },
      formVersion,
      notify: {
        provider: 'simulated',
        recipient,
        simulateFailure: simulateFailure as 'none' | 'always',
        maxAttempts: maxAttempts!,
        backoffBaseSeconds: backoffBaseSeconds!,
        backoffMaxSeconds: backoffMaxSeconds!,
        leaseSeconds: leaseSeconds!,
        batchSize: batchSize!,
      },
      retention: { registrationDays: registrationDays!, notificationDays: notificationDays! },
      rateLimit,
    },
  };
}

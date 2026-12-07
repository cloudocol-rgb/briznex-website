/**
 * Spam verification (Cloudflare Turnstile) behind a provider abstraction (D127).
 * The live adapter verifies every token server-side with Siteverify; the simulated adapter is
 * deterministic, makes no network calls and is refused by config.ts outside `local`.
 */
export type VerificationFailure =
  | 'missing'
  | 'invalid'
  | 'expired_or_replayed'
  | 'hostname_mismatch'
  | 'action_mismatch'
  | 'stale'
  | 'unavailable'
  | 'misconfigured';

export type VerificationResult = { ok: true } | { ok: false; reason: VerificationFailure };

export interface Verifier {
  verify(token: string | null): Promise<VerificationResult>;
}

/** Failures the visitor can fix by trying again (403); the rest are service problems (503). */
export function isServiceFailure(reason: VerificationFailure): boolean {
  return reason === 'unavailable' || reason === 'misconfigured';
}

export const SITEVERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';
const TOKEN_MAX_AGE_SECONDS = 300; // Turnstile tokens are valid for five minutes
const CLOCK_SKEW_SECONDS = 30;

interface SiteverifyResponse {
  success?: unknown;
  'error-codes'?: unknown;
  hostname?: unknown;
  action?: unknown;
  challenge_ts?: unknown;
}

export interface LiveVerifierOptions {
  secret: string;
  expectedHostnames: string[];
  expectedAction: string;
  fetch: typeof fetch;
  now: () => Date;
  randomId: () => string;
  timeoutMs?: number;
}

export function createLiveVerifier(options: LiveVerifierOptions): Verifier {
  const timeoutMs = options.timeoutMs ?? 5000;

  async function call(
    token: string,
    idempotencyKey: string,
  ): Promise<SiteverifyResponse | 'unavailable'> {
    const body = new URLSearchParams({
      secret: options.secret,
      response: token,
      idempotency_key: idempotencyKey,
    });
    // The visitor's IP address is deliberately not sent (data minimisation, D127).
    try {
      const response = await options.fetch(SITEVERIFY_URL, {
        method: 'POST',
        body,
        signal: AbortSignal.timeout(timeoutMs),
      });
      if (response.status >= 500) return 'unavailable';
      return (await response.json()) as SiteverifyResponse;
    } catch {
      return 'unavailable'; // timeout, network failure or unreadable response
    }
  }

  return {
    async verify(token) {
      if (!token) return { ok: false, reason: 'missing' };
      const key = options.randomId();
      let result = await call(token, key);
      // One retry with the same idempotency key, so a retried token is not treated as replayed.
      const errors = (r: SiteverifyResponse) =>
        Array.isArray(r['error-codes']) ? r['error-codes'] : [];
      if (result === 'unavailable' || errors(result).includes('internal-error'))
        result = await call(token, key);
      if (result === 'unavailable') return { ok: false, reason: 'unavailable' };

      const codes = errors(result);
      if (result.success !== true) {
        if (codes.includes('timeout-or-duplicate'))
          return { ok: false, reason: 'expired_or_replayed' };
        if (codes.includes('missing-input-response') || codes.includes('invalid-input-response'))
          return { ok: false, reason: 'invalid' };
        if (codes.includes('internal-error')) return { ok: false, reason: 'unavailable' };
        if (
          codes.includes('missing-input-secret') ||
          codes.includes('invalid-input-secret') ||
          codes.includes('bad-request')
        )
          return { ok: false, reason: 'misconfigured' };
        return { ok: false, reason: 'invalid' };
      }
      if (
        typeof result.hostname !== 'string' ||
        !options.expectedHostnames.includes(result.hostname)
      )
        return { ok: false, reason: 'hostname_mismatch' };
      if (result.action !== options.expectedAction) return { ok: false, reason: 'action_mismatch' };
      const solved =
        typeof result.challenge_ts === 'string' ? Date.parse(result.challenge_ts) : NaN;
      const age = (options.now().getTime() - solved) / 1000;
      if (
        !Number.isFinite(age) ||
        age > TOKEN_MAX_AGE_SECONDS + CLOCK_SKEW_SECONDS ||
        age < -CLOCK_SKEW_SECONDS
      )
        return { ok: false, reason: 'stale' };
      return { ok: true };
    },
  };
}

/**
 * Local-only simulation. Tokens: `sim-pass:<unique>` passes once (a second use is a replay);
 * `sim-fail` is invalid; `sim-expired` is expired; `sim-unavailable` simulates a provider outage.
 */
export function createSimulatedVerifier(usedTokens: Set<string>): Verifier {
  return {
    async verify(token) {
      if (!token) return { ok: false, reason: 'missing' };
      if (token === 'sim-expired') return { ok: false, reason: 'expired_or_replayed' };
      if (token === 'sim-unavailable') return { ok: false, reason: 'unavailable' };
      if (!/^sim-pass:[A-Za-z0-9-]{1,64}$/.test(token)) return { ok: false, reason: 'invalid' };
      if (usedTokens.has(token)) return { ok: false, reason: 'expired_or_replayed' };
      usedTokens.add(token);
      if (usedTokens.size > 10000) usedTokens.clear(); // bounded memory in long-running dev sessions
      return { ok: true };
    },
  };
}

/**
 * Abuse protection: two limits per request (D128).
 *  - client: keyed by a SHA-256 hash of the connecting IP, so the raw address is never passed on
 *    or logged. Cloudflare advises against IP keys because shared addresses (for example mobile
 *    carrier NAT) can group many people, so this limit is generous and Turnstile stays the
 *    primary control.
 *  - endpoint: one shared key, a ceiling on total registration traffic per location.
 * Staging and production use Workers Rate Limiting bindings (approximate, per Cloudflare location).
 * The in-memory limiter is for unit tests only: it is per-isolate and not a distributed limit.
 */
import type { RateLimitBinding } from './config.ts';

export interface Limiter {
  allow(key: string): Promise<boolean>;
}

export function bindingLimiter(binding: RateLimitBinding): Limiter {
  return {
    async allow(key) {
      const { success } = await binding.limit({ key });
      return success;
    },
  };
}

export function memoryLimiter(
  state: Map<string, { count: number; windowStart: number }>,
  perWindow: number,
  windowMs: number,
  now: () => number,
): Limiter {
  return {
    async allow(key) {
      const t = now();
      const entry = state.get(key);
      if (!entry || t - entry.windowStart >= windowMs) {
        state.set(key, { count: 1, windowStart: t });
        return true;
      }
      entry.count += 1;
      return entry.count <= perWindow;
    },
  };
}

export async function clientKey(request: Request): Promise<string> {
  const ip = request.headers.get('CF-Connecting-IP') ?? 'unknown';
  const digest = await crypto.subtle.digest(
    'SHA-256',
    new TextEncoder().encode(`briznex-registration:${ip}`),
  );
  const hex = [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
  return `client:${hex.slice(0, 32)}`;
}

export const ENDPOINT_KEY = 'endpoint:registrations';

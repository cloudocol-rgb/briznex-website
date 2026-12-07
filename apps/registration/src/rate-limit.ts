/**
 * Abuse protection: two limits per request (D128).
 *  - client: keyed by a SHA-256 hash of the connecting IP, so the raw address is never passed on
 *    or logged. Cloudflare advises against IP keys because shared addresses (for example mobile
 *    carrier NAT) can group many people, so this limit is generous and Turnstile stays the
 *    primary control.
 *  - endpoint: one shared key, a soft ceiling on registration traffic.
 * Staging and production use Workers Rate Limiting bindings. Their counts are approximate,
 * eventually consistent and kept separately in each Cloudflare location, so neither limit is a
 * guaranteed global maximum: traffic spread across locations, or arriving while counts
 * propagate, can exceed it.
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

/**
 * IPv6 clients usually control a whole /64, so keying on the full address would let one client
 * rotate addresses past the limit. IPv4 addresses are used as they are.
 */
export function rateLimitSubject(ip: string): string {
  if (!ip.includes(':')) return ip;
  const [head = '', tail = ''] = ip.toLowerCase().split('::');
  const left = head ? head.split(':') : [];
  const right = ip.includes('::') && tail ? tail.split(':') : [];
  const groups = ip.includes('::')
    ? [...left, ...Array(Math.max(0, 8 - left.length - right.length)).fill('0'), ...right]
    : left;
  return `${groups
    .slice(0, 4)
    .map((g) => g.replace(/^0+(?=.)/, ''))
    .join(':')}::/64`;
}

/**
 * The key is a SHA-256 digest of the client address. This is pseudonymisation, not
 * anonymisation: an IPv4 digest can be reversed by trying every address. It is used only as a
 * transient rate-limit key; this service never stores or logs it.
 */
export async function clientKey(request: Request): Promise<string> {
  const ip = rateLimitSubject(request.headers.get('CF-Connecting-IP') ?? 'unknown');
  const digest = await crypto.subtle.digest(
    'SHA-256',
    new TextEncoder().encode(`briznex-registration:${ip}`),
  );
  const hex = [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
  return `client:${hex.slice(0, 32)}`;
}

export const ENDPOINT_KEY = 'endpoint:registrations';

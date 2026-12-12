/**
 * Hosted check of the registration Worker's per-client rate limit (WP-07C, D177; R-57 open).
 *
 * NOT run against the public staging preview: since D178 the preview forwards no API requests.
 * Kept, with its tests, as the agreed method to close R-57 once the private registration Worker
 * is reachable again through an approved, protected test route.
 *
 * Cloudflare's rate-limit binding is approximate: each check uses a locally cached count and
 * counts synchronise in the background, so "a burst of requests can result in more than [limit]
 * calls to limit() returning success: true" (Cloudflare docs, Rate Limiting → Accuracy). A burst
 * of 14 back-to-back requests therefore proves nothing either way.
 *
 * This probe instead:
 *  - waits for a fresh window first (the caller pauses ~65 s), so earlier checks do not count;
 *  - sends invalid, synthetic requests (`{}`) that are always rejected before storage, paced at a
 *    fixed interval so background synchronisation can catch up;
 *  - stops at the first 429, and gives up after a fixed bound (default 30 requests over ~30 s,
 *    three times the configured limit of 10 per 60 s);
 *  - accepts only the registration Worker's own 429: JSON `{"ok":false,"error":"rate_limited"}`,
 *    `Retry-After: 60`, nosniff and no-store. A 429 from any other layer
 *    (plain text, e.g. a proxy or gateway limiter) does NOT count.
 * Every response before the 429 must be a 400 rejection; any 2xx fails the check.
 */
export type ProbeResponse = {
  status: number;
  contentType: string | null;
  retryAfter: string | null;
  nosniff: string | null;
  cacheControl: string | null;
  body: string;
};

export type ProbeOptions = {
  send: () => Promise<ProbeResponse>;
  maxRequests?: number;
  spacingMs?: number;
  sleep?: (ms: number) => Promise<void>;
};

export type ProbeResult = {
  pass: boolean;
  requests: number;
  firstLimitedAt: number | null;
  statuses: number[];
  problems: string[];
};

export const PROBE_LIMITS = {
  maxRequests: { min: 12, max: 40 },
  spacingMs: { min: 250, max: 5000 },
};

const clamp = (value: number, { min, max }: { min: number; max: number }) =>
  Math.min(Math.max(Number.isFinite(value) ? value : min, min), max);

/** True only for the registration Worker's documented rate-limit response. */
export function isRegistrationRateLimit(r: ProbeResponse): string[] {
  const problems: string[] = [];
  if (r.status !== 429) return [`status ${r.status}, not 429`];
  let error: unknown;
  try {
    error = (JSON.parse(r.body) as { error?: unknown }).error;
  } catch {
    error = undefined;
  }
  if (!/^application\/json/.test(r.contentType ?? ''))
    problems.push(
      `429 is not JSON (${r.contentType ?? 'no content type'}): it came from the gateway, not the registration Worker`,
    );
  if (error !== 'rate_limited')
    problems.push(`429 error code is ${JSON.stringify(error)}, not "rate_limited"`);
  if (r.retryAfter !== '60')
    problems.push(`Retry-After is ${JSON.stringify(r.retryAfter)}, not "60"`);
  if (r.nosniff !== 'nosniff') problems.push('429 lacks X-Content-Type-Options: nosniff');
  if (!/no-store/.test(r.cacheControl ?? '')) problems.push('429 lacks Cache-Control: no-store');
  return problems;
}

export async function runRateLimitProbe(options: ProbeOptions): Promise<ProbeResult> {
  const maxRequests = clamp(options.maxRequests ?? 30, PROBE_LIMITS.maxRequests);
  const spacingMs = clamp(options.spacingMs ?? 1000, PROBE_LIMITS.spacingMs);
  const sleep = options.sleep ?? ((ms: number) => new Promise((r) => setTimeout(r, ms)));
  const statuses: number[] = [];
  const problems: string[] = [];
  for (let i = 1; i <= maxRequests; i += 1) {
    const r = await options.send();
    statuses.push(r.status);
    if (r.status === 429) {
      problems.push(...isRegistrationRateLimit(r));
      return { pass: problems.length === 0, requests: i, firstLimitedAt: i, statuses, problems };
    }
    if (r.status >= 200 && r.status < 300) {
      problems.push(`request ${i} was accepted (${r.status}); probes must never be stored`);
      return { pass: false, requests: i, firstLimitedAt: null, statuses, problems };
    }
    if (r.status !== 400) {
      problems.push(
        `request ${i} returned ${r.status}; only 400 rejections are expected before the limit`,
      );
      return { pass: false, requests: i, firstLimitedAt: null, statuses, problems };
    }
    if (i < maxRequests) await sleep(spacingMs);
  }
  problems.push(`no 429 within ${maxRequests} requests spaced ${spacingMs} ms apart`);
  return { pass: false, requests: maxRequests, firstLimitedAt: null, statuses, problems };
}

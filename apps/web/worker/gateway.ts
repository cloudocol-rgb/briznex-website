/**
 * Protected-staging gateway for the website (Worker name: briznex-web-staging; D171, ADR-023).
 * Runs before every request, including every static asset (`run_worker_first: true`):
 *  1. fails closed (generic 503, no content) unless it is configured as staging with usable
 *     Basic-auth credentials (Worker secrets), the auth rate limiter and both bindings;
 *  2. redirects plain HTTP to HTTPS without asking for credentials;
 *  3. rate-limits every request per client IP before checking credentials (AUTH_RATE_LIMITER);
 *  4. requires valid HTTP Basic credentials on every request, compared in constant time;
 *  5. forwards only /api/v1/early-access/* to the private registration Worker (service binding;
 *     that Worker has no public URL), without the Authorization or Cookie headers; returns 404
 *     for any other /api path and serves the static export for everything else;
 *  6. adds `X-Robots-Tag: noindex`, `Cache-Control: private, no-store` and baseline security
 *     headers to every response.
 * Not used in production, which is a separate, later decision (WP-09).
 */
import {
  credentialProblems,
  credentialsMatch,
  parseBasicAuth,
  REALM,
  type Credentials,
} from './basic-auth.ts';

interface Fetcher {
  fetch(request: Request): Promise<Response>;
}
interface RateLimiter {
  limit(options: { key: string }): Promise<{ success: boolean }>;
}

export interface GatewayEnv {
  ASSETS?: Fetcher;
  REGISTRATION?: Fetcher;
  AUTH_RATE_LIMITER?: RateLimiter;
  ENVIRONMENT?: string;
  STAGING_AUTH_USERNAME?: string;
  STAGING_AUTH_PASSWORD?: string;
  /** Source commit of this deployment (set with `wrangler deploy --var`); shown only after sign-in. */
  STAGING_BUILD?: string;
}

const API_PREFIX = '/api/v1/early-access/';

/** Gateway-generated responses carry no content that needs scripts, styles or frames. */
function plain(status: number, text: string, extra: Record<string, string> = {}): Response {
  return new Response(text, {
    status,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'",
      ...extra,
    },
  });
}

/**
 * Baseline headers on EVERY response (assets, API, 401/404/429/503), whether or not the asset
 * layer applied `_headers`. A CSP from `_headers` or the API is kept; the gateway never
 * replaces it with a weaker one.
 */
function protect(response: Response): Response {
  const out = new Response(response.body, response);
  out.headers.set('X-Robots-Tag', 'noindex, nofollow, noarchive');
  out.headers.set('Cache-Control', 'private, no-store');
  out.headers.set('Referrer-Policy', 'no-referrer');
  out.headers.set('X-Content-Type-Options', 'nosniff');
  out.headers.set('X-Frame-Options', 'DENY');
  out.headers.set('Strict-Transport-Security', 'max-age=31536000');
  if (!out.headers.has('Permissions-Policy'))
    out.headers.set(
      'Permissions-Policy',
      'camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()',
    );
  return out;
}

/** A copy of the request without the staging credentials or cookies. */
function withoutCredentials(request: Request): Request {
  const copy = new Request(request);
  copy.headers.delete('Authorization');
  copy.headers.delete('Cookie');
  return copy;
}

export async function handleGateway(request: Request, env: GatewayEnv): Promise<Response> {
  const configured =
    env.ENVIRONMENT === 'staging' &&
    credentialProblems(env.STAGING_AUTH_USERNAME, env.STAGING_AUTH_PASSWORD).length === 0 &&
    !!env.AUTH_RATE_LIMITER &&
    !!env.ASSETS &&
    !!env.REGISTRATION;
  if (!configured) return protect(plain(503, 'Staging is not configured.'));

  const url = new URL(request.url);
  if (url.protocol !== 'https:') {
    url.protocol = 'https:';
    return protect(new Response(null, { status: 301, headers: { Location: url.toString() } }));
  }

  // Every request counts, signed in or not, so guessing is bounded per client IP. The IP is used
  // only as the limiter key: it is never logged or stored.
  let allowed = false;
  try {
    const key = request.headers.get('CF-Connecting-IP') ?? 'unknown';
    allowed = (await env.AUTH_RATE_LIMITER!.limit({ key })).success;
  } catch {
    return protect(plain(503, 'Staging is temporarily unavailable.'));
  }
  if (!allowed) return protect(plain(429, 'Too many requests.', { 'Retry-After': '60' }));

  const expected: Credentials = {
    username: env.STAGING_AUTH_USERNAME!,
    password: env.STAGING_AUTH_PASSWORD!,
  };
  const presented = parseBasicAuth(request.headers.get('Authorization'));
  if (!(await credentialsMatch(presented, expected)))
    return protect(
      plain(401, 'Authentication required.', {
        'WWW-Authenticate': `Basic realm="${REALM}", charset="UTF-8"`,
      }),
    );

  const forwarded = withoutCredentials(request);
  const response = url.pathname.startsWith(API_PREFIX)
    ? await env.REGISTRATION!.fetch(forwarded)
    : url.pathname === '/api' || url.pathname.startsWith('/api/')
      ? plain(404, 'Not found.')
      : await env.ASSETS!.fetch(forwarded);
  const out = protect(response);
  if (env.STAGING_BUILD && /^[0-9a-f]{40}$/.test(env.STAGING_BUILD))
    out.headers.set('X-Staging-Build', env.STAGING_BUILD);
  return out;
}

const gateway = {
  fetch(request: Request, env: GatewayEnv): Promise<Response> {
    return handleGateway(request, env);
  },
};

export default gateway;

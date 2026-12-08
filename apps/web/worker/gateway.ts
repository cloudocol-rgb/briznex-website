/**
 * Protected-staging gateway for the website (Worker name: briznex-web-staging, D136/D137).
 * Runs before every asset (`run_worker_first: true`):
 *  1. refuses to serve anything unless it is configured as staging with a real Access team and AUD;
 *  2. requires a valid Cloudflare Access application token on every request;
 *  3. forwards only /api/v1/early-access/* to the private registration Worker (service binding;
 *     that Worker has no public URL), returns 404 for any other /api path, and serves the static
 *     export for everything else;
 *  4. adds `X-Robots-Tag: noindex` and `Cache-Control: private, no-store` to every response.
 * Not used in production, which is a separate, later decision (WP-09).
 */
import { verifyAccessJwt } from './access-jwt.ts';

interface Fetcher {
  fetch(request: Request): Promise<Response>;
}

export interface GatewayEnv {
  ASSETS?: Fetcher;
  REGISTRATION?: Fetcher;
  ENVIRONMENT?: string;
  ACCESS_TEAM_DOMAIN?: string;
  ACCESS_AUD?: string;
}

const API_PREFIX = '/api/v1/early-access/';
const TEAM_DOMAIN = /^https:\/\/[a-z0-9-]+\.cloudflareaccess\.com$/;

/** Gateway-generated responses carry no content that needs scripts, styles or frames. */
function plain(status: number, text: string): Response {
  return new Response(text, {
    status,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'",
    },
  });
}

/**
 * Baseline headers on EVERY response (assets, API, 403/404/503), whether or not the asset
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
  if (!out.headers.has('Permissions-Policy'))
    out.headers.set(
      'Permissions-Policy',
      'camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()',
    );
  return out;
}

export async function handleGateway(
  request: Request,
  env: GatewayEnv,
  deps: { fetch: typeof fetch; now: () => number },
): Promise<Response> {
  const team = env.ACCESS_TEAM_DOMAIN ?? '';
  const aud = env.ACCESS_AUD ?? '';
  const configured =
    env.ENVIRONMENT === 'staging' &&
    TEAM_DOMAIN.test(team) &&
    /^[a-f0-9]{32,128}$/.test(aud) &&
    !!env.ASSETS &&
    !!env.REGISTRATION;
  if (!configured) return protect(plain(503, 'Staging is not configured.'));

  const token = request.headers.get('Cf-Access-Jwt-Assertion');
  const allowed = await verifyAccessJwt(token, {
    teamDomain: team,
    audience: aud,
    fetch: deps.fetch,
    now: deps.now,
  });
  if (!allowed) return protect(plain(403, 'Access denied.'));

  const { pathname } = new URL(request.url);
  if (pathname.startsWith(API_PREFIX)) return protect(await env.REGISTRATION!.fetch(request));
  if (pathname === '/api' || pathname.startsWith('/api/')) return protect(plain(404, 'Not found.'));
  return protect(await env.ASSETS!.fetch(request));
}

const gateway = {
  fetch(request: Request, env: GatewayEnv): Promise<Response> {
    return handleGateway(request, env, {
      fetch: (input, init) => fetch(input, init),
      now: () => Date.now(),
    });
  },
};

export default gateway;

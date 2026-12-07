/**
 * Cloudflare Access application-token validation (defence in depth for protected staging, D137).
 * Access already blocks unauthenticated visitors at the edge; the gateway additionally verifies
 * the `Cf-Access-Jwt-Assertion` header so a misconfigured or missing Access policy fails closed.
 * Keys come from the team's certs endpoint (Access rotates them every 6 weeks).
 */
export interface AccessCheck {
  teamDomain: string; // https://<team>.cloudflareaccess.com
  audience: string; // Access application AUD tag
  fetch: typeof fetch;
  now: () => number;
}

interface Jwk extends JsonWebKey {
  kid?: string;
}

const CACHE_MS = 10 * 60 * 1000;
const SKEW_S = 60;
const cache = new Map<string, { keys: Jwk[]; at: number }>();

function b64urlToBytes(value: string): Uint8Array<ArrayBuffer> {
  const b64 = value
    .replace(/-/g, '+')
    .replace(/_/g, '/')
    .padEnd(Math.ceil(value.length / 4) * 4, '=');
  const bin = atob(b64);
  const out = new Uint8Array(new ArrayBuffer(bin.length));
  for (let i = 0; i < bin.length; i += 1) out[i] = bin.charCodeAt(i);
  return out;
}

function decodeJson(part: string): Record<string, unknown> | null {
  try {
    const value: unknown = JSON.parse(new TextDecoder().decode(b64urlToBytes(part)));
    return typeof value === 'object' && value !== null ? (value as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

async function keysFor(check: AccessCheck, refresh: boolean): Promise<Jwk[]> {
  const hit = cache.get(check.teamDomain);
  if (hit && !refresh && check.now() - hit.at < CACHE_MS) return hit.keys;
  const response = await check.fetch(`${check.teamDomain}/cdn-cgi/access/certs`);
  if (!response.ok) throw new Error('certs unavailable');
  const body = (await response.json()) as { keys?: Jwk[] };
  const keys = Array.isArray(body.keys) ? body.keys : [];
  cache.set(check.teamDomain, { keys, at: check.now() });
  return keys;
}

export function clearKeyCache(): void {
  cache.clear();
}

export async function verifyAccessJwt(token: string | null, check: AccessCheck): Promise<boolean> {
  if (!token) return false;
  const parts = token.split('.');
  if (parts.length !== 3) return false;
  const [h = '', p = '', sig = ''] = parts;
  const header = decodeJson(h);
  const payload = decodeJson(p);
  if (!header || !payload || header.alg !== 'RS256' || typeof header.kid !== 'string') return false;

  let keys: Jwk[];
  try {
    keys = await keysFor(check, false);
    if (!keys.some((k) => k.kid === header.kid)) keys = await keysFor(check, true);
  } catch {
    return false; // fail closed if the certs endpoint cannot be reached
  }
  const jwk = keys.find((k) => k.kid === header.kid);
  if (!jwk) return false;
  try {
    const key = await crypto.subtle.importKey(
      'jwk',
      { kty: jwk.kty, n: jwk.n, e: jwk.e, alg: 'RS256', ext: true } as JsonWebKey,
      { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
      false,
      ['verify'],
    );
    const ok = await crypto.subtle.verify(
      'RSASSA-PKCS1-v1_5',
      key,
      b64urlToBytes(sig),
      new TextEncoder().encode(`${h}.${p}`),
    );
    if (!ok) return false;
  } catch {
    return false;
  }

  const nowS = Math.floor(check.now() / 1000);
  const aud = payload.aud;
  const audiences = Array.isArray(aud) ? aud : [aud];
  if (payload.iss !== check.teamDomain) return false;
  if (!audiences.includes(check.audience)) return false;
  if (typeof payload.exp !== 'number' || payload.exp <= nowS - SKEW_S) return false;
  if (typeof payload.nbf === 'number' && payload.nbf > nowS + SKEW_S) return false;
  return true;
}

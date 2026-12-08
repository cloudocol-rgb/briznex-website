/**
 * HTTP Basic authentication for protected staging (D171, ADR-023).
 *
 * Credentials live only in Worker secrets (STAGING_AUTH_USERNAME, STAGING_AUTH_PASSWORD), set
 * from GitHub environment secrets at deployment. They never appear in vars, build output or logs.
 * Comparison hashes both sides with SHA-256 and compares the digests in constant time, so the
 * response time does not reveal how much of a guess was right.
 */
export const REALM = 'Briznex staging';
export const MIN_PASSWORD_LENGTH = 32;
export const MAX_USERNAME_LENGTH = 64;
export const MAX_PASSWORD_LENGTH = 256;
const MAX_HEADER_LENGTH = 1024;

export type Credentials = { username: string; password: string };

/** Problems with configured credentials; an empty list means they are usable. Never echoes values. */
export function credentialProblems(username: string | undefined, password: string | undefined) {
  const problems: string[] = [];
  if (!username) problems.push('username is missing');
  else if (username.length > MAX_USERNAME_LENGTH || /[:\s]/.test(username))
    problems.push(`username must be 1–${MAX_USERNAME_LENGTH} characters without ":" or spaces`);
  if (!password) problems.push('password is missing');
  else if (password.length < MIN_PASSWORD_LENGTH || password.length > MAX_PASSWORD_LENGTH)
    problems.push(`password must be ${MIN_PASSWORD_LENGTH}–${MAX_PASSWORD_LENGTH} characters`);
  else if (new Set(password).size < 10) problems.push('password is not random enough');
  return problems;
}

/** Parses `Authorization: Basic …`; returns null for anything malformed. */
export function parseBasicAuth(header: string | null): Credentials | null {
  if (!header || header.length > MAX_HEADER_LENGTH) return null;
  const match = /^Basic ([A-Za-z0-9+/]+={0,2})$/i.exec(header.trim());
  if (!match?.[1]) return null;
  let decoded: string;
  try {
    const binary = atob(match[1]);
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    decoded = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    return null;
  }
  const colon = decoded.indexOf(':');
  if (colon < 0) return null;
  return { username: decoded.slice(0, colon), password: decoded.slice(colon + 1) };
}

async function digest(value: string): Promise<Uint8Array> {
  return new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value)));
}

function equalBytes(a: Uint8Array, b: Uint8Array): boolean {
  let diff = a.length ^ b.length;
  for (let i = 0; i < a.length; i += 1) diff |= (a[i] ?? 0) ^ (b[i] ?? 0);
  return diff === 0;
}

/** Constant-time comparison of the presented credentials with the configured ones. */
export async function credentialsMatch(presented: Credentials | null, expected: Credentials) {
  const [pu, pp, eu, ep] = await Promise.all([
    digest(presented?.username ?? ''),
    digest(presented?.password ?? ''),
    digest(expected.username),
    digest(expected.password),
  ]);
  // Both comparisons always run; `&` (not `&&`) avoids a short-circuit timing difference.
  const both = (Number(equalBytes(pu, eu)) & Number(equalBytes(pp, ep))) === 1;
  return presented !== null && both;
}

/**
 * Verifies that Cloudflare Access, with this team and application, protects protected staging.
 * The staging deploy workflow runs it BEFORE uploading any content in protected mode, and again
 * afterwards. Every probe is unauthenticated; any response other than a redirect to this team's
 * Access login (for example a page, a 503 or a direct 403 from the Worker) fails the check.
 *
 * Usage (from apps/web): STAGING_ACCESS_TEAM_DOMAIN=… STAGING_ACCESS_AUD=… \
 *   node scripts/staging/verify-access.ts
 */
import { identifiersFromEnv, isAccessLogin, STAGING_URL } from './identifiers.ts';

const PATHS = ['/', '/early-access/test-form', '/robots.txt', '/api/v1/early-access/registrations'];

const ids = identifiersFromEnv(process.env);
let failed = 0;
for (const path of PATHS) {
  let status = 0;
  let location: string | null = null;
  try {
    const r = await fetch(STAGING_URL + path, {
      redirect: 'manual',
      headers: { 'User-Agent': 'briznex-staging-access-check/1.0' },
    });
    status = r.status;
    location = r.headers.get('location');
  } catch (error) {
    location = null;
    console.error(`verify-access: ${path}: ${String((error as Error).message)}`);
  }
  const ok = isAccessLogin(status, location, ids);
  if (!ok) failed += 1;
  // Only the status and the login host are printed: never cookies or tokens.
  const host = location ? (URL.canParse(location) ? new URL(location).host : 'unparseable') : '-';
  console.log(`${ok ? 'PASS' : 'FAIL'} ${path} status ${status} → ${host}`);
}
if (failed) {
  console.error(
    `verify-access: ${failed} path(s) are not behind this Access application. Do not expose content.`,
  );
  process.exit(1);
}
console.log('verify-access: every probe redirects to this team’s Access login');

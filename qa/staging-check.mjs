// Hosted acceptance checks for PROTECTED STAGING (WP-07C / WP-08 hosted), docs/20 §5.
// Run on the operator's own computer (Node 24):
//   node qa/staging-check.mjs
//   STAGING_ACCESS_COOKIE=<CF_Authorization value> node qa/staging-check.mjs   # authenticated checks
// The staging deploy workflow (.github/workflows/staging-deploy.yml) runs only the
// unauthenticated part: STAGING_CHECK_SCOPE=unauthenticated, with STAGING_EXPECT=access (only an
// Access login redirect or denial counts) or STAGING_EXPECT=bootstrap (only the fail-closed 503
// counts). The authenticated part needs a person's own sign-in and never runs in CI.
// The cookie comes from the operator's own signed-in browser session (DevTools → Application →
// Cookies → CF_Authorization). It is used only in request headers and is never printed, logged
// or written to disk. No registration data is stored: every API probe is rejected before storage.
const SITE = process.env.STAGING_URL ?? 'https://briznex-web-staging.cloudocol-4b6.workers.dev';
const REGISTRATION_WORKERS_DEV =
  process.env.REGISTRATION_URL ?? 'https://briznex-registration-staging.cloudocol-4b6.workers.dev';
const COOKIE = process.env.STAGING_ACCESS_COOKIE;
const API = '/api/v1/early-access/registrations';
const results = [];
const record = (area, check, pass, detail = '') =>
  results.push({ area, check, result: pass ? 'PASS' : 'FAIL', detail });
const UA = { 'User-Agent': 'briznex-staging-check/1.0 (+https://briznex.com)' };

async function get(path, { auth = false, method = 'GET', headers = {}, body } = {}) {
  const h = { ...UA, ...headers };
  if (auth) h.Cookie = `CF_Authorization=${COOKIE}`;
  try {
    const r = await fetch(path.startsWith('http') ? path : SITE + path, {
      method,
      headers: h,
      body,
      redirect: 'manual',
    });
    return { status: r.status, headers: r.headers, text: method === 'HEAD' ? '' : await r.text() };
  } catch (error) {
    return { status: 0, headers: new Headers(), text: String(error.cause?.code ?? error.message) };
  }
}

const EXPECT = process.env.STAGING_EXPECT ?? 'either'; // access | bootstrap | either
const SCOPE = process.env.STAGING_CHECK_SCOPE ?? 'all'; // all | unauthenticated
if (
  !['access', 'bootstrap', 'either'].includes(EXPECT) ||
  !['all', 'unauthenticated'].includes(SCOPE)
)
  throw new Error(
    'STAGING_EXPECT must be access|bootstrap|either; STAGING_CHECK_SCOPE all|unauthenticated',
  );
const accessDenied = (r) =>
  (r.status >= 300 &&
    r.status < 400 &&
    /cloudflareaccess\.com/.test(r.headers.get('location') ?? '')) ||
  r.status === 401 ||
  r.status === 403;
const bootstrapClosed = (r) => r.status === 503 && /Staging is not configured/.test(r.text);
const deniedOrLogin = (r) =>
  (EXPECT !== 'bootstrap' && accessDenied(r)) || (EXPECT !== 'access' && bootstrapClosed(r));
const leaks = (r) =>
  /Clear control of your products|data-registration-form|briznex-registration/i.test(r.text);

// 1. Unauthenticated: every path must be denied or redirected to Access login, with no content.
for (const path of [
  '/',
  '/features',
  '/early-access/test-form',
  '/design-system',
  '/_next/static/chunks/x.js',
  '/no-such-page',
  '/robots.txt',
]) {
  const r = await get(path);
  record(
    'access',
    `unauthenticated GET ${path}`,
    deniedOrLogin(r) && !leaks(r),
    `status ${r.status}`,
  );
}
{
  const r = await get(API, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: SITE },
    body: '{}',
  });
  record(
    'access',
    'unauthenticated POST to the registration API',
    deniedOrLogin(r) && !leaks(r),
    `status ${r.status}`,
  );
}
{
  const r = await get(REGISTRATION_WORKERS_DEV + API, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{}',
  });
  record(
    'isolation',
    'registration Worker has no reachable workers.dev URL',
    r.status === 0 || r.status === 404 || r.status >= 500 || r.status === 403,
    `status ${r.status || r.text}`,
  );
}

// 2. Authenticated (only with the operator's own Access cookie).
if (COOKIE && SCOPE !== 'unauthenticated') {
  for (const path of [
    '/',
    '/features',
    '/solutions',
    '/about',
    '/early-access',
    '/early-access/test-form',
  ]) {
    const r = await get(path, { auth: true, headers: { 'Accept-Encoding': 'br, gzip' } });
    const csp = r.headers.get('content-security-policy') ?? '';
    record('pages', `GET ${path} 200`, r.status === 200, `status ${r.status}`);
    record(
      'headers',
      `${path} CSP (hashes, no unsafe-inline)`,
      /script-src 'self'/.test(csp) && !/'unsafe-inline'|'unsafe-eval'/.test(csp),
      csp ? 'present' : 'missing',
    );
    record(
      'headers',
      `${path} staging CSP allows Turnstile`,
      csp.includes('https://challenges.cloudflare.com'),
    );
    record('headers', `${path} noindex`, /noindex/.test(r.headers.get('x-robots-tag') ?? ''));
    record(
      'headers',
      `${path} nosniff + frame protection`,
      r.headers.get('x-content-type-options') === 'nosniff' &&
        r.headers.get('x-frame-options') === 'DENY',
    );
    record(
      'delivery',
      `${path} compressed`,
      /br|gzip/.test(r.headers.get('content-encoding') ?? ''),
      r.headers.get('content-encoding') ?? 'none (may be applied after the Worker)',
    );
  }
  const home = await get('/', { auth: true });
  const asset = home.text.match(/\/_next\/static\/chunks\/[^"]+\.js/)?.[0];
  if (asset) {
    const r = await get(asset, { auth: true, headers: { 'Accept-Encoding': 'br, gzip' } });
    record('delivery', 'static JS asset served', r.status === 200, `${asset} ${r.status}`);
    record(
      'headers',
      'static asset nosniff',
      r.headers.get('x-content-type-options') === 'nosniff',
    );
  }
  const font = home.text.match(/\/_next\/static\/media\/[^")]+\.woff2/)?.[0];
  if (font)
    record(
      'delivery',
      'font served',
      (await get(font, { auth: true, method: 'HEAD' })).status === 200,
      font,
    );
  const nf = await get('/no-such-page', { auth: true });
  record(
    'routing',
    'custom 404 with status 404',
    nf.status === 404 && /Page not found/.test(nf.text),
    `status ${nf.status}`,
  );
  record(
    'headers',
    '404 response has security headers',
    nf.headers.get('x-content-type-options') === 'nosniff',
  );
  const slash = await get('/about/', { auth: true });
  record(
    'routing',
    '/about/ redirects to /about',
    slash.status === 307 && (slash.headers.get('location') ?? '').endsWith('/about'),
    `${slash.status} ${slash.headers.get('location')}`,
  );
  const robots = await get('/robots.txt', { auth: true });
  record(
    'indexing',
    'robots.txt does not reference a sitemap (non-production)',
    robots.status === 200 && !/Sitemap:/.test(robots.text),
  );

  // API probes: rejected before any storage.
  const post = (body, origin = SITE) =>
    get(API, {
      auth: true,
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: origin },
      body: JSON.stringify(body),
    });
  const bad = await post({ fullName: 'Synthetic Check' }, 'https://evil.example');
  record('api', 'foreign Origin refused (403)', bad.status === 403, `status ${bad.status}`);
  const invalid = await post({});
  record(
    'api',
    'invalid input rejected (400, no storage)',
    invalid.status === 400,
    `status ${invalid.status} ${invalid.text.slice(0, 80)}`,
  );
  record(
    'headers',
    'API response has nosniff and no-store',
    invalid.headers.get('x-content-type-options') === 'nosniff' &&
      /no-store/.test(invalid.headers.get('cache-control') ?? ''),
  );
  const unverified = await post({
    fullName: 'Synthetic Check',
    email: 'synthetic.check@example.invalid',
    businessName: 'Synthetic Business',
    businessType: 'trader',
    privacyAcknowledged: true,
    marketingOptIn: false,
    noticeVersion: 'draft-unapproved',
    formVersion: 'ea-1',
    sourcePath: '/early-access/test-form',
    website: '',
    turnstileToken: 'not-a-real-token',
  });
  record(
    'turnstile',
    'invalid Turnstile token rejected server-side (403)',
    unverified.status === 403 && /verification_failed/.test(unverified.text),
    `status ${unverified.status}`,
  );
  const statuses = [];
  for (let i = 0; i < 14; i += 1) statuses.push((await post({})).status);
  record(
    'abuse',
    'rate limit returns 429 within 14 rapid requests (approximate, per location)',
    statuses.includes(429),
    statuses.join(','),
  );
} else if (SCOPE !== 'unauthenticated') {
  record('pages', 'authenticated checks', false, 'skipped: set STAGING_ACCESS_COOKIE to run them');
}

console.table(results);
const failed = results.filter((r) => r.result === 'FAIL').length;
console.log(`${results.length - failed} passed, ${failed} failed`);
process.exitCode = failed ? 1 : 0;

// Hosted acceptance checks for PROTECTED STAGING (WP-07C / WP-08 hosted), docs/21 §5–6.
// Staging is protected by HTTP Basic authentication in the gateway Worker (D171, ADR-023).
//
// The staging deploy workflow runs this after every deployment, with the credentials from the
// GitHub `staging` environment secrets. It can also run on any computer with Node 24:
//   STAGING_AUTH_USERNAME=… STAGING_AUTH_PASSWORD=… node qa/staging-check.mjs
// Without credentials only the unauthenticated checks run (and the run is marked incomplete).
// Credentials are used only in request headers: they are never printed, logged or written.
// STAGING_EXPECT_BUILD=<full commit SHA> first waits (bounded: STAGING_READY_ATTEMPTS × STAGING_READY_DELAY_MS,
// default 12 × 10 s) until the gateway reports that build. The wait only decides when the checks
// start; every check below runs once and must pass as written.
// No registration data is stored: every API probe is rejected before storage.
import { waitForBuild } from '../apps/web/scripts/staging/readiness.ts';

const SITE = process.env.STAGING_URL ?? 'https://briznex-web-staging.cloudocol-4b6.workers.dev';
const REGISTRATION_WORKERS_DEV =
  process.env.REGISTRATION_URL ?? 'https://briznex-registration-staging.cloudocol-4b6.workers.dev';
const USERNAME = process.env.STAGING_AUTH_USERNAME ?? '';
const PASSWORD = process.env.STAGING_AUTH_PASSWORD ?? '';
const AUTH =
  USERNAME && PASSWORD ? `Basic ${Buffer.from(`${USERNAME}:${PASSWORD}`).toString('base64')}` : '';
const WRONG = `Basic ${Buffer.from(`${USERNAME || 'staging'}:not-the-password-${Date.now()}`).toString('base64')}`;
const EXPECT_BUILD = process.env.STAGING_EXPECT_BUILD ?? '';
const API = '/api/v1/early-access/registrations';
const REALM = 'Basic realm="Briznex staging", charset="UTF-8"';
const results = [];
const record = (area, check, pass, detail = '') =>
  results.push({ area, check, result: pass ? 'PASS' : 'FAIL', detail });
const UA = { 'User-Agent': 'briznex-staging-check/2.0 (+https://briznex.com)' };

async function get(path, { auth = false, credentials, method = 'GET', headers = {}, body } = {}) {
  const h = { ...UA, ...headers };
  if (auth) h.Authorization = AUTH;
  if (credentials) h.Authorization = credentials;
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

const finish = () => {
  console.table(results);
  const failed = results.filter((r) => r.result === 'FAIL').length;
  console.log(`${results.length - failed} passed, ${failed} failed`);
  process.exitCode = failed ? 1 : 0;
};

// 0. Bounded wait for the new deployment (only when a build is expected and credentials exist).
if (EXPECT_BUILD) {
  if (!AUTH) {
    record('readiness', 'expected build needs credentials', false, 'set STAGING_AUTH_*');
    finish();
    process.exit();
  }
  const ready = await waitForBuild({
    expected: EXPECT_BUILD,
    attempts: Number(process.env.STAGING_READY_ATTEMPTS ?? 12),
    delayMs: Number(process.env.STAGING_READY_DELAY_MS ?? 10_000),
    probe: async () => {
      const r = await get('/', { auth: true, method: 'HEAD' });
      return { status: r.status, build: r.headers.get('x-staging-build') };
    },
    log: (line) => console.log(line),
  });
  record(
    'readiness',
    'deployed build is live',
    ready.ready,
    `${ready.attempts} attempt(s); ${ready.ready ? 'ready' : ready.last}`,
  );
  if (!ready.ready) {
    finish();
    process.exit();
  }
}

const challenged = (r) =>
  r.status === 401 &&
  r.headers.get('www-authenticate') === REALM &&
  /noindex/.test(r.headers.get('x-robots-tag') ?? '') &&
  r.headers.get('x-content-type-options') === 'nosniff' &&
  /no-store/.test(r.headers.get('cache-control') ?? '') &&
  !r.headers.get('x-staging-build');
const leaks = (r) =>
  /Clear control of your products|data-registration-form|briznex-registration|_next\/static/i.test(
    r.text,
  );

// 1. Unauthenticated and wrong credentials: every path is challenged, with no content.
const home = AUTH ? await get('/', { auth: true }) : { text: '' };
const realAsset = home.text.match(/\/_next\/static\/chunks\/[^"]+\.js/)?.[0];
const realFont = home.text.match(/\/_next\/static\/media\/[^")]+\.woff2/)?.[0];
const unauthPaths = [
  '/',
  '/features',
  '/early-access/test-form',
  '/design-system',
  '/_next/static/chunks/x.js',
  '/favicon.ico',
  '/no-such-page',
  '/robots.txt',
  ...(realAsset ? [realAsset] : []),
  ...(realFont ? [realFont] : []),
];
for (const path of unauthPaths) {
  const r = await get(path);
  record('auth', `no credentials: GET ${path}`, challenged(r) && !leaks(r), `status ${r.status}`);
}
if (AUTH && !realAsset) record('auth', 'a real asset URL was found to probe', false);
{
  const r = await get('/', { credentials: WRONG });
  record('auth', 'wrong password: GET /', challenged(r) && !leaks(r), `status ${r.status}`);
}
for (const credentials of [undefined, WRONG]) {
  const r = await get(API, {
    credentials,
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: SITE },
    body: '{}',
  });
  record(
    'auth',
    `${credentials ? 'wrong password' : 'no credentials'}: POST to the registration API`,
    challenged(r) && !leaks(r),
    `status ${r.status}`,
  );
}
{
  const r = await get(SITE.replace(/^https:/, 'http:') + '/features');
  const location = r.headers.get('location') ?? '';
  record(
    'auth',
    'plain HTTP redirects to HTTPS without content',
    r.status >= 301 && r.status <= 308 && location.startsWith('https://') && !leaks(r),
    `status ${r.status}`,
  );
}

// 2. The registration Worker has no public URL of its own.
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

// 3. Authenticated (with the staging credentials).
if (AUTH) {
  if (EXPECT_BUILD)
    record(
      'pages',
      'X-Staging-Build matches the deployed commit',
      home.headers.get('x-staging-build') === EXPECT_BUILD,
    );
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
} else {
  record(
    'pages',
    'authenticated checks',
    false,
    'skipped: set STAGING_AUTH_USERNAME and STAGING_AUTH_PASSWORD',
  );
}

finish();

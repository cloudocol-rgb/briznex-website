// Hosted acceptance checks for the PUBLIC STAGING PREVIEW (D178, ADR-024; docs/21 §5).
//
// The preview is the static marketing site on workers.dev: no sign-in, no Worker script, no
// registration form and no registration API. The staging deploy workflow runs this after every
// deployment; anyone can also run it with Node 24:
//   node qa/staging-check.mjs
// STAGING_EXPECT_BUILD=<full commit SHA> first waits (bounded: STAGING_READY_ATTEMPTS ×
// STAGING_READY_DELAY_MS, default 12 × 10 s) until GET / reports that build in X-Staging-Build on
// STAGING_READY_CONFIRMATIONS consecutive responses (default 3, STAGING_READY_CONFIRM_DELAY_MS
// apart, default 5 s): a Cloudflare rollout reaches edge locations progressively, so one matching
// response does not prove it has settled.
// The wait only decides when the checks start; every check below runs once and must pass.
// Nothing is submitted or stored: the registration API is not reachable from the preview.
import { waitForBuild } from '../apps/web/scripts/staging/readiness.ts';

const SITE = process.env.STAGING_URL ?? 'https://briznex-web-staging.cloudocol-4b6.workers.dev';
const REGISTRATION_WORKERS_DEV =
  process.env.REGISTRATION_URL ?? 'https://briznex-registration-staging.cloudocol-4b6.workers.dev';
const EXPECT_BUILD = process.env.STAGING_EXPECT_BUILD ?? '';
const API = '/api/v1/early-access/registrations';
const PAGES = ['/', '/features', '/solutions', '/about', '/early-access'];
const INTERNAL = ['/design-system', '/early-access/test-form'];
const results = [];
const record = (area, check, pass, detail = '') =>
  results.push({ area, check, result: pass ? 'PASS' : 'FAIL', detail });
const UA = { 'User-Agent': 'briznex-staging-check/3.0 (+https://briznex.com)' };

async function get(path, { method = 'GET', headers = {}, body } = {}) {
  try {
    const r = await fetch(path.startsWith('http') ? path : SITE + path, {
      method,
      headers: { ...UA, ...headers },
      body,
      redirect: 'manual',
    });
    return { status: r.status, headers: r.headers, text: method === 'HEAD' ? '' : await r.text() };
  } catch (error) {
    return { status: 0, headers: new Headers(), text: String(error.cause?.code ?? error.message) };
  }
}

/** Cloudflare request identifiers, for diagnosing which edge and cache answered. */
const edge = (h) =>
  ['cf-ray', 'cf-cache-status', 'age']
    .map((k) => (h.get(k) ? `${k} ${h.get(k)}` : ''))
    .filter(Boolean)
    .join(', ');

const finish = () => {
  console.table(results);
  const failed = results.filter((r) => r.result === 'FAIL').length;
  console.log(`${results.length - failed} passed, ${failed} failed`);
  process.exitCode = failed ? 1 : 0;
};

// 0. Bounded wait for the new deployment.
if (EXPECT_BUILD) {
  const ready = await waitForBuild({
    expected: EXPECT_BUILD,
    attempts: Number(process.env.STAGING_READY_ATTEMPTS ?? 12),
    delayMs: Number(process.env.STAGING_READY_DELAY_MS ?? 10_000),
    confirmations: Number(process.env.STAGING_READY_CONFIRMATIONS ?? 3),
    confirmDelayMs: Number(process.env.STAGING_READY_CONFIRM_DELAY_MS ?? 5_000),
    // GET, like the acceptance check that verifies the same header afterwards.
    probe: async () => {
      const r = await get('/');
      return { status: r.status, build: r.headers.get('x-staging-build'), detail: edge(r.headers) };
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

const noindex = (r) => /noindex/.test(r.headers.get('x-robots-tag') ?? '');
const baseline = (r) =>
  r.headers.get('x-content-type-options') === 'nosniff' &&
  r.headers.get('x-frame-options') === 'DENY' &&
  /frame-ancestors 'none'/.test(r.headers.get('content-security-policy') ?? '');
const internalMarkers = /data-registration-form|Registration form test|Simulated outcome|sim-pass:/;

// 1. Every approved marketing page loads publicly, without credentials.
for (const path of PAGES) {
  const r = await get(path, { headers: { 'Accept-Encoding': 'br, gzip' } });
  const csp = r.headers.get('content-security-policy') ?? '';
  record('pages', `GET ${path} 200 without credentials`, r.status === 200, `status ${r.status}`);
  record('pages', `${path} asks for no credentials`, !r.headers.get('www-authenticate'));
  record(
    'headers',
    `${path} CSP: hashes, no unsafe-inline/eval, no Turnstile, frame-src none`,
    /script-src 'self'/.test(csp) &&
      !/'unsafe-inline'|'unsafe-eval'|challenges\.cloudflare\.com/.test(csp) &&
      /frame-src 'none'/.test(csp),
    csp ? 'present' : 'missing',
  );
  record('headers', `${path} noindex`, noindex(r));
  record('headers', `${path} nosniff, DENY, frame-ancestors none`, baseline(r));
  record(
    'content',
    `${path} has no form, registration API or Turnstile`,
    !/<form[\s>]/i.test(r.text) && !r.text.includes(API) && !/turnstile/i.test(r.text),
  );
  record(
    'delivery',
    `${path} compressed`,
    /br|gzip/.test(r.headers.get('content-encoding') ?? ''),
    r.headers.get('content-encoding') ?? 'none',
  );
}

// 2. Internal routes are not part of the public build.
for (const path of INTERNAL) {
  const r = await get(path);
  record(
    'isolation',
    `${path} is not published (404, no internal content)`,
    r.status === 404 && !internalMarkers.test(r.text),
    `status ${r.status}`,
  );
}

// 3. The registration API is not forwarded, and the registration Worker stays private.
{
  const r = await get(API, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: SITE },
    body: '{}',
  });
  record(
    'isolation',
    'POST to the registration API is not forwarded (404/405, no API response)',
    (r.status === 404 || r.status === 405) &&
      !/"ok"\s*:|rate_limited|validation_failed/.test(r.text),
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

// 4. Assets, 404, redirects and indexing.
const home = await get('/');
const asset = home.text.match(/\/_next\/static\/chunks\/[^"]+\.js/)?.[0];
if (asset) {
  const r = await get(asset, { headers: { 'Accept-Encoding': 'br, gzip' } });
  record('delivery', 'static JS asset served', r.status === 200, `${asset} ${r.status}`);
  record('headers', 'static asset nosniff', r.headers.get('x-content-type-options') === 'nosniff');
  record(
    'delivery',
    'static asset cached immutably',
    /immutable/.test(r.headers.get('cache-control') ?? ''),
  );
} else record('delivery', 'a static JS asset is referenced by the home page', false);
const font = home.text.match(/\/_next\/static\/media\/[^")]+\.woff2/)?.[0];
record(
  'delivery',
  'font served',
  !!font && (await get(font, { method: 'HEAD' })).status === 200,
  font ?? 'not found',
);
if (EXPECT_BUILD) {
  const served = home.headers.get('x-staging-build');
  record(
    'readiness',
    'X-Staging-Build matches the deployed commit',
    served === EXPECT_BUILD,
    `expected ${EXPECT_BUILD}, received ${served ?? 'none'}; ${edge(home.headers) || 'no edge headers'}`,
  );
}
const nf = await get('/no-such-page');
record(
  'routing',
  'custom 404 with status 404',
  nf.status === 404 && /Page not found/.test(nf.text),
  `status ${nf.status}`,
);
record('headers', '404 response has security headers and noindex', baseline(nf) && noindex(nf));
const slash = await get('/about/');
record(
  'routing',
  '/about/ redirects to /about',
  slash.status >= 301 &&
    slash.status <= 308 &&
    (slash.headers.get('location') ?? '').endsWith('/about'),
  `${slash.status} ${slash.headers.get('location')}`,
);
const robots = await get('/robots.txt');
record(
  'indexing',
  'robots.txt does not reference a sitemap (non-production)',
  robots.status === 200 && !/Sitemap:/.test(robots.text),
);

finish();

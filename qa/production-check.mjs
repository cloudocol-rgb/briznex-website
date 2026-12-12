// Post-deployment acceptance checks for the PRODUCTION marketing website (docs/26 §6).
//
// Read-only: GET/HEAD requests plus one empty POST that must be refused. Nothing is submitted
// or stored. Run with Node 24:
//   node qa/production-check.mjs
// PRODUCTION_URL      site to check (default https://briznex.com)
// PRODUCTION_EXPECT_DIR  path to the export that was deployed (apps/web/out). When set, the check
//   first waits (bounded, like the staging check) until GET / returns exactly that export's
//   index.html on 3 consecutive responses, then requires every page to match byte for byte.
//   Production carries no build header, so the deployed bytes are the build identity.
// WWW_URL / APP_URL   optional: also verify the www redirect and that the application still
//   answers at its new address (application continuity). Leave unset until those steps exist.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { waitForBuild } from '../apps/web/scripts/staging/readiness.ts';

const SITE = (process.env.PRODUCTION_URL ?? 'https://briznex.com').replace(/\/$/, '');
const EXPECT_DIR = process.env.PRODUCTION_EXPECT_DIR ?? '';
const WWW = process.env.WWW_URL ?? '';
const APP = process.env.APP_URL ?? '';
const PAGES = {
  '/': 'index.html',
  '/features': 'features.html',
  '/solutions': 'solutions.html',
  '/about': 'about.html',
  '/early-access': 'early-access.html',
};
const INTERNAL = [
  '/design-system',
  '/early-access/test-form',
  '/.release/build-manifest.json',
  '/wrangler.jsonc',
];
const API = '/api/v1/early-access/registrations';
const UA = { 'User-Agent': 'briznex-production-check/1.0 (+https://briznex.com)' };
const results = [];
const record = (area, check, pass, detail = '') =>
  results.push({ area, check, result: pass ? 'PASS' : 'FAIL', detail });
const sha = (s) => createHash('sha256').update(s).digest('hex');
const local = (file) => (EXPECT_DIR ? readFileSync(join(EXPECT_DIR, file), 'utf8') : null);

async function get(url, { method = 'GET', body } = {}) {
  const full = url.startsWith('http') ? url : SITE + url;
  try {
    const r = await fetch(full, { method, headers: UA, body, redirect: 'manual' });
    return { status: r.status, headers: r.headers, text: method === 'HEAD' ? '' : await r.text() };
  } catch (error) {
    return { status: 0, headers: new Headers(), text: String(error.cause?.code ?? error.message) };
  }
}
const edge = (h) =>
  ['cf-ray', 'cf-cache-status', 'server']
    .map((k) => (h.get(k) ? `${k} ${h.get(k)}` : ''))
    .filter(Boolean)
    .join(', ');
const finish = () => {
  console.table(results);
  const failed = results.filter((r) => r.result === 'FAIL').length;
  console.log(`${results.length - failed} passed, ${failed} failed`);
  process.exitCode = failed ? 1 : 0;
};

// 0. Bounded wait until the deployed export is what the edge serves.
if (EXPECT_DIR) {
  const expected = sha(local('index.html'));
  const ready = await waitForBuild({
    expected,
    attempts: Number(process.env.PRODUCTION_READY_ATTEMPTS ?? 18),
    delayMs: Number(process.env.PRODUCTION_READY_DELAY_MS ?? 10_000),
    confirmations: 3,
    confirmDelayMs: 5_000,
    probe: async () => {
      const r = await get('/');
      return {
        status: r.status,
        build: r.status === 200 ? sha(r.text) : null,
        detail: edge(r.headers),
      };
    },
    log: (line) => console.log(line),
  });
  record(
    'readiness',
    'deployed export is live (index.html digest)',
    ready.ready,
    `${ready.attempts} attempt(s); ${ready.ready ? 'ready' : ready.last}`,
  );
  if (!ready.ready) {
    finish();
    process.exit();
  }
}

// 1. Pages: status, identity, indexing, canonical, security headers, no form or backend.
for (const [path, file] of Object.entries(PAGES)) {
  const r = await get(path);
  const h = r.headers;
  const canonical = `https://briznex.com${path === '/' ? '' : path}`;
  record('pages', `GET ${path} 200`, r.status === 200, `status ${r.status}; ${edge(h)}`);
  if (EXPECT_DIR) record('identity', `${path} matches the deployed export`, r.text === local(file));
  record(
    'indexing',
    `${path} is index, follow with no noindex header`,
    /name="robots" content="index, follow"/.test(r.text) && !h.get('x-robots-tag'),
  );
  record(
    'seo',
    `${path} canonical is ${canonical}`,
    r.text.includes(`rel="canonical" href="${canonical}"`),
  );
  const csp = h.get('content-security-policy') ?? '';
  record(
    'headers',
    `${path} CSP hashes, no unsafe-inline/eval, frame-ancestors none`,
    /script-src 'self' 'sha256-/.test(csp) &&
      !/'unsafe-inline'|'unsafe-eval'/.test(csp) &&
      /frame-ancestors 'none'/.test(csp),
  );
  record(
    'headers',
    `${path} nosniff, DENY, HSTS`,
    h.get('x-content-type-options') === 'nosniff' &&
      h.get('x-frame-options') === 'DENY' &&
      /max-age=\d{7,}/.test(h.get('strict-transport-security') ?? ''),
  );
  record(
    'isolation',
    `${path} has no staging marker, form, registration API or Turnstile`,
    !h.get('x-staging-build') && !/<form|challenges\.cloudflare\.com|\/api\/v1\//.test(r.text),
  );
}

// 2. Internal routes and the registration API are not published.
for (const path of INTERNAL) {
  const r = await get(path);
  record('isolation', `${path} not published (404)`, r.status === 404, `status ${r.status}`);
}
{
  const r = await get(API, { method: 'POST', body: '' });
  record(
    'isolation',
    'POST to the registration API is refused (404/405)',
    [404, 405].includes(r.status) && !/"ok"\s*:/.test(r.text),
    `status ${r.status}`,
  );
}

// 3. Routing, robots and sitemap.
{
  const r = await get('/no-such-page-' + Date.now());
  record(
    'routing',
    'unknown path: custom 404 page with status 404 and noindex',
    r.status === 404 && /Page not found/.test(r.text) && /noindex/.test(r.text),
    `status ${r.status}`,
  );
  const s = await get('/about/');
  record(
    'routing',
    '/about/ redirects to /about',
    [301, 307, 308].includes(s.status) && /\/about$/.test(s.headers.get('location') ?? ''),
    `${s.status} ${s.headers.get('location') ?? ''}`,
  );
  const robots = await get('/robots.txt');
  record(
    'indexing',
    'robots.txt allows crawling and names the sitemap',
    robots.status === 200 &&
      /Allow: \//.test(robots.text) &&
      robots.text.includes('Sitemap: https://briznex.com/sitemap.xml'),
  );
  const sm = await get('/sitemap.xml');
  const locs = [...sm.text.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]).sort();
  const want = Object.keys(PAGES)
    .map((p) => `https://briznex.com${p === '/' ? '/' : p}`)
    .sort();
  record(
    'indexing',
    'sitemap lists exactly the 5 public pages',
    sm.status === 200 && JSON.stringify(locs) === JSON.stringify(want),
    locs.join(' '),
  );
}

// 4. HTTPS: plain HTTP redirects to HTTPS on the same host.
if (SITE.startsWith('https://')) {
  const r = await get(SITE.replace('https://', 'http://') + '/');
  record(
    'https',
    'http:// redirects to https://',
    [301, 302, 307, 308].includes(r.status) &&
      (r.headers.get('location') ?? '').startsWith('https://'),
    `${r.status} ${r.headers.get('location') ?? ''}`,
  );
}

// 5. Optional: www alias and application continuity.
if (WWW) {
  const r = await get(WWW + '/');
  record(
    'domains',
    `${WWW} redirects to ${SITE}`,
    [301, 308].includes(r.status) && (r.headers.get('location') ?? '').startsWith(SITE),
    `${r.status} ${r.headers.get('location') ?? ''}`,
  );
}
if (APP) {
  const r = await get(APP + '/');
  record(
    'application',
    `${APP} answers (application continuity)`,
    r.status === 200,
    `status ${r.status}; ${edge(r.headers)}`,
  );
}

finish();

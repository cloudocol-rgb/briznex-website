/**
 * Negative tests for the production release safeguards (synthetic fixtures only; nothing is
 * built, uploaded or deployed). Numbers refer to the mandatory list in docs/18 §7.
 */
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import {
  checkCiContext,
  checkEnvironment,
  checkManifest,
  checkRegistrationClosed,
  checkReleaseAuthorisation,
  checkWranglerConfig,
  exportDigest,
  RELEASE_FILE,
  verifyExport,
} from './checks.ts';
import { buildHeaders } from '../generate-headers.ts';

const webDir = fileURLToPath(new URL('../../', import.meta.url));
const productionConfig = join(webDir, 'wrangler.jsonc');
const good = { NEXT_PUBLIC_SITE_ENV: 'production', NEXT_PUBLIC_SITE_URL: 'https://briznex.com' };
const COMMIT = 'a'.repeat(40);

function page(route: string, robots = 'index, follow') {
  const canonical = route === '/' ? 'https://briznex.com' : `https://briznex.com${route}`;
  return `<!DOCTYPE html><html lang="en-GB"><head><meta name="robots" content="${robots}"/><link rel="canonical" href="${canonical}"/></head><body><main><h1>Clear control of your products and stock.</h1></main></body></html>`;
}

/** A minimal export with the same shape as a real production build. */
function fixture(): string {
  const dir = mkdtempSync(join(tmpdir(), 'bx-export-'));
  const files: Record<string, string> = {
    'index.html': page('/'),
    'features.html': page('/features'),
    'solutions.html': page('/solutions'),
    'about.html': page('/about'),
    'early-access.html': page('/early-access'),
    '404.html':
      '<!DOCTYPE html><html><head><meta name="robots" content="noindex"/></head><body><h1>Page not found</h1></body></html>',
    'robots.txt': 'User-Agent: *\nAllow: /\n\nSitemap: https://briznex.com/sitemap.xml\n',
    'sitemap.xml': ['/', '/features', '/solutions', '/about', '/early-access']
      .map((r) => `<url><loc>https://briznex.com${r === '/' ? '/' : r}</loc></url>`)
      .join(''),
    '_next/static/chunks/app.js': 'console.log("site")',
    '_next/static/media/inter.woff2': 'font',
  };
  files['_headers'] = buildHeaders(
    Object.entries(files)
      .filter(([n]) => n.endsWith('.html'))
      .map(([, c]) => c),
    'production',
  );
  for (const [name, content] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, name)), { recursive: true });
    writeFileSync(join(dir, name), content);
  }
  return dir;
}

function add(dir: string, name: string, content: string) {
  mkdirSync(dirname(join(dir, name)), { recursive: true });
  writeFileSync(join(dir, name), content);
}

test('a well-formed production export and environment pass', () => {
  const dir = fixture();
  assert.deepEqual(verifyExport(dir), []);
  assert.deepEqual(checkEnvironment(good), []);
  assert.deepEqual(
    checkCiContext({ WRANGLER_CI_OVERRIDE_NAME: 'briznex-website', WORKERS_CI_BRANCH: 'main' }),
    [],
  );
  assert.deepEqual(checkRegistrationClosed('closed'), []);
  rmSync(dir, { recursive: true });
});

test('1–4: missing, development, staging and wrong-URL environments are rejected', () => {
  assert.match(
    checkEnvironment({}).join(),
    /NEXT_PUBLIC_SITE_ENV is missing.*NEXT_PUBLIC_SITE_URL is missing/,
  );
  assert.match(
    checkEnvironment({ ...good, NEXT_PUBLIC_SITE_ENV: 'development' }).join(),
    /is "development"/,
  );
  assert.match(
    checkEnvironment({ ...good, NEXT_PUBLIC_SITE_ENV: 'staging' }).join(),
    /is "staging"/,
  );
  for (const url of [
    'https://staging.briznex.com',
    'http://briznex.com',
    'https://briznex.com/',
    'https://www.briznex.com',
  ])
    assert.match(
      checkEnvironment({ ...good, NEXT_PUBLIC_SITE_URL: url }).join(),
      /must be https:\/\/briznex\.com/,
      url,
    );
});

test('5: a development or staging export (noindex pages, preview routes) is rejected', () => {
  const dir = fixture();
  add(dir, 'features.html', page('/features', 'noindex, nofollow'));
  const problems = verifyExport(dir).join('\n');
  assert.match(problems, /noindex in a production page/);
  assert.match(problems, /robots must be exactly "index, follow"/);
  rmSync(dir, { recursive: true });
});

test('5–6: stale, replaced or mismatched build artefacts are rejected', () => {
  const dir = fixture();
  const manifestDir = mkdtempSync(join(tmpdir(), 'bx-manifest-'));
  const manifest = join(manifestDir, 'build-manifest.json');
  const write = (over: Record<string, string> = {}) =>
    writeFileSync(
      manifest,
      JSON.stringify({
        siteEnv: 'production',
        siteUrl: 'https://briznex.com',
        commit: COMMIT,
        digest: exportDigest(dir),
        ...over,
      }),
    );
  write();
  assert.deepEqual(checkManifest(manifest, dir, COMMIT), []);
  assert.match(
    checkManifest(join(manifestDir, 'missing.json'), dir, COMMIT).join(),
    /no production build manifest/,
  );
  write({ siteEnv: 'staging' });
  assert.match(checkManifest(manifest, dir, COMMIT).join(), /built for "staging"/);
  write({ commit: 'b'.repeat(40) });
  assert.match(checkManifest(manifest, dir, COMMIT).join(), /not the commit being released/);
  write();
  add(dir, 'about.html', page('/about') + '<!-- rebuilt later -->');
  assert.match(checkManifest(manifest, dir, COMMIT).join(), /changed after the production build/);
  rmSync(dir, { recursive: true });
  rmSync(manifestDir, { recursive: true });
});

test('7: open registration is rejected', () => {
  assert.match(checkRegistrationClosed('open').join(), /must be "closed"/);
});

test('8: a configured registration API URL is rejected', () => {
  assert.match(
    checkEnvironment({
      ...good,
      NEXT_PUBLIC_REGISTRATION_API_URL: '/api/v1/early-access/registrations',
    }).join(),
    /registration API/,
  );
});

test('9–10: exported test-form and design-system files are rejected', () => {
  for (const name of [
    'early-access/test-form.html',
    'early-access/test-form.txt',
    'design-system.html',
    'design-system/__next.page.txt',
  ]) {
    const dir = fixture();
    add(dir, name, '<html></html>');
    assert.match(verifyExport(dir).join(), /development or Worker file/, name);
    rmSync(dir, { recursive: true });
  }
});

test('development-only form identifiers, simulated tokens and backend code are rejected', () => {
  for (const [name, content] of [
    ['_next/static/chunks/x.js', 'x("data-registration-form","test-only")'],
    ['_next/static/chunks/y.js', 'fetch("/api/v1/early-access/registrations")'],
    ['_next/static/chunks/z.js', 'token="sim-pass:1"'],
    ['_next/static/chunks/w.js', 'INSERT INTO notification_outbox'],
    ['_next/static/chunks/v.js', 'headers.get("Cf-Access-Jwt-Assertion")'],
    ['_worker.js', 'export default {}'],
  ]) {
    const dir = fixture();
    add(dir, name!, content!);
    assert.ok(verifyExport(dir).length > 0, name);
    rmSync(dir, { recursive: true });
  }
});

test('placeholders, unapproved claims and invalid indexing are rejected', () => {
  const cases: [string, string, RegExp][] = [
    [
      'about.html',
      page('/about').replace('</h1>', '</h1><p>[Approved description pending]</p>'),
      /placeholder/,
    ],
    [
      'features.html',
      page('/features').replace('</h1>', '</h1><p>Our AI-powered automation.</p>'),
      /unapproved claim/,
    ],
    [
      'solutions.html',
      page('/solutions').replace(
        'https://briznex.com/solutions',
        'https://staging.briznex.com/solutions',
      ),
      /canonical/,
    ],
    ['robots.txt', 'User-Agent: *\nDisallow: /\n', /robots.txt/],
    ['sitemap.xml', '<url><loc>https://briznex.com/early-access/test-form</loc></url>', /sitemap/],
    ['404.html', '<html><head></head><body>Not found</body></html>', /must be noindex/],
  ];
  for (const [name, content, expected] of cases) {
    const dir = fixture();
    add(dir, name, content);
    assert.match(verifyExport(dir).join('\n'), expected, name);
    rmSync(dir, { recursive: true });
  }
  assert.match(verifyExport('/nonexistent/out').join(), /does not exist/);
});

test('the committed production Wrangler configuration passes', () => {
  assert.deepEqual(checkWranglerConfig(productionConfig, productionConfig), []);
});

test('11–12: the registration and staging Worker configurations are rejected', () => {
  const registration = join(webDir, '../registration/wrangler.jsonc');
  const staging = join(webDir, 'wrangler.staging.json');
  const r = checkWranglerConfig(registration, productionConfig).join('\n');
  assert.match(r, /not the production website configuration/);
  assert.match(r, /has "main"/);
  assert.match(r, /has "env"/);
  const s = checkWranglerConfig(staging, productionConfig).join('\n');
  assert.match(s, /Worker name is "briznex-web-staging"/);
  assert.match(s, /workers_dev must be false/, 'the public staging preview lives on workers.dev');
});

test('a tampered production configuration is rejected', () => {
  const dir = mkdtempSync(join(tmpdir(), 'bx-cfg-'));
  const path = join(dir, 'wrangler.jsonc');
  const base = {
    name: 'briznex-website',
    compatibility_date: '2026-11-20',
    workers_dev: false,
    preview_urls: false,
    assets: {
      directory: './out',
      not_found_handling: '404-page',
      html_handling: 'drop-trailing-slash',
    },
  };
  const variants: [Record<string, unknown>, RegExp][] = [
    [{ ...base, workers_dev: true }, /workers_dev/],
    [{ ...base, preview_urls: true }, /preview_urls/],
    [{ ...base, main: 'src/index.ts' }, /has "main"/],
    [{ ...base, d1_databases: [] }, /has "d1_databases"/],
    [{ ...base, routes: [{ pattern: 'briznex.com/*' }] }, /has "routes"/],
    [{ ...base, triggers: { crons: ['* * * * *'] } }, /has "triggers"/],
    [
      { ...base, assets: { ...base.assets, html_handling: 'auto-trailing-slash' } },
      /drop-trailing-slash/,
    ],
    [{ ...base, assets: { ...base.assets, not_found_handling: 'none' } }, /404-page/],
    [{ ...base, assets: { ...base.assets, directory: './.next' } }, /\.\/out/],
    [{ ...base, compatibility_date: undefined }, /compatibility_date/],
  ];
  for (const [config, expected] of variants) {
    writeFileSync(path, JSON.stringify(config));
    assert.match(checkWranglerConfig(path, path).join('\n'), expected);
  }
  rmSync(dir, { recursive: true });
});

test('13: an unexpected Worker-name override or non-production branch is rejected', () => {
  assert.match(
    checkCiContext({ WRANGLER_CI_OVERRIDE_NAME: 'briznex-web-staging' }).join(),
    /WRANGLER_CI_OVERRIDE_NAME/,
  );
  assert.match(
    checkCiContext({ WRANGLER_CI_OVERRIDE_NAME: 'briznex-registration' }).join(),
    /WRANGLER_CI_OVERRIDE_NAME/,
  );
  assert.match(checkCiContext({ WORKERS_CI_BRANCH: 'feat/something' }).join(), /only from "main"/);
});

test('14: release authorisation is required, specific and confirmed by the deploy environment', () => {
  const ok = {
    authorised: true,
    approvedCommit: COMMIT,
    approvedBy: 'Product owner',
    approvalReference: 'Release approval 1',
    approvedOn: '2027-01-15',
  };
  const ctx = {
    head: COMMIT,
    changedSinceApproved: [] as string[] | null,
    env: { BRIZNEX_RELEASE_COMMIT: COMMIT },
  };
  assert.deepEqual(checkReleaseAuthorisation(ok, ctx), []);
  assert.match(checkReleaseAuthorisation({ authorised: false }, ctx).join(), /not authorised/);
  assert.match(checkReleaseAuthorisation({}, ctx).join(), /not authorised/);
  assert.match(checkReleaseAuthorisation(ok, { ...ctx, env: {} }).join(), /BRIZNEX_RELEASE_COMMIT/);
  assert.match(
    checkReleaseAuthorisation(ok, {
      ...ctx,
      env: { BRIZNEX_RELEASE_COMMIT: 'b'.repeat(40) },
    }).join(),
    /BRIZNEX_RELEASE_COMMIT/,
  );
  assert.match(checkReleaseAuthorisation({ ...ok, approvedBy: '' }, ctx).join(), /approvedBy/);
  assert.match(
    checkReleaseAuthorisation({ ...ok, approvedCommit: 'abc' }, ctx).join(),
    /40-character/,
  );
  const later = 'c'.repeat(40);
  assert.deepEqual(
    checkReleaseAuthorisation(ok, { ...ctx, head: later, changedSinceApproved: [RELEASE_FILE] }),
    [],
  );
  assert.match(
    checkReleaseAuthorisation(ok, {
      ...ctx,
      head: later,
      changedSinceApproved: [RELEASE_FILE, 'apps/web/src/app/page.tsx'],
    }).join(),
    /changes more than the release file/,
  );
  assert.match(
    checkReleaseAuthorisation(ok, { ...ctx, head: later, changedSinceApproved: null }).join(),
    /does not descend/,
  );
});

test('the committed release file is not authorised', async () => {
  const { readFileSync } = await import('node:fs');
  const release = JSON.parse(readFileSync(join(webDir, 'release/production-release.json'), 'utf8'));
  assert.equal(release.authorised, false);
  assert.match(
    checkReleaseAuthorisation(release, { head: COMMIT, changedSinceApproved: [], env: {} }).join(),
    /not authorised/,
  );
});

test('security headers: missing, weakened or out-of-date CSPs are rejected', () => {
  const cases: [(dir: string) => void, RegExp][] = [
    [(d) => rmSync(join(d, '_headers')), /missing _headers/],
    [
      (d) =>
        add(
          d,
          '_headers',
          "/*\n  Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline'\n",
        ),
      /unsafe-inline/,
    ],
    [
      (d) =>
        add(d, 'about.html', page('/about').replace('</body>', '<script>alert(1)</script></body>')),
      /not covered by the CSP/,
    ],
    [
      (d) => add(d, '_headers', buildHeaders([page('/')], 'staging')),
      /noindex on the production site/,
    ],
  ];
  for (const [mutate, expected] of cases) {
    const dir = fixture();
    mutate(dir);
    assert.match(verifyExport(dir).join('\n'), expected);
    rmSync(dir, { recursive: true });
  }
});

test('production rejects any Turnstile configuration (site key, CSP allowance, script reference)', () => {
  assert.match(
    checkEnvironment({
      ...good,
      NEXT_PUBLIC_TURNSTILE_SITE_KEY: '1x00000000000000000000AA',
    }).join(),
    /TURNSTILE_SITE_KEY/,
  );
  const dir = fixture();
  add(
    dir,
    '_headers',
    // Only internal development builds allow Turnstile (D178); production must refuse it.
    buildHeaders([page('/')], 'development').replace(/\n {2}X-Robots-Tag[^\n]*/, ''),
  );
  assert.match(verifyExport(dir).join('\n'), /allows Turnstile/);
  rmSync(dir, { recursive: true });
  const dir2 = fixture();
  add(
    dir2,
    '_next/static/chunks/t.js',
    'load("https://challenges.cloudflare.com/turnstile/v0/api.js")',
  );
  assert.match(verifyExport(dir2).join('\n'), /challenges\.cloudflare\.com/);
  rmSync(dir2, { recursive: true });
});

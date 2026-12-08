import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { credentialProblems, parseBasicAuth } from './basic-auth.ts';
import { handleGateway, type GatewayEnv } from './gateway.ts';

// Synthetic test credentials only; never used anywhere real.
const USER = 'staging-tester';
const PASS = 'Zq7-synthetic-test-password-Hk3m9Pw2';
const basic = (u: string, p: string) => `Basic ${Buffer.from(`${u}:${p}`).toString('base64')}`;
const GOOD = basic(USER, PASS);
const BUILD = 'a'.repeat(40);

/** In-memory stand-in for the Workers rate-limit binding (fixed window, per key). */
function limiter(max: number) {
  const counts = new Map<string, number>();
  return {
    keys: counts,
    limit: async ({ key }: { key: string }) => {
      counts.set(key, (counts.get(key) ?? 0) + 1);
      return { success: (counts.get(key) ?? 0) <= max };
    },
  };
}

function setup(overrides: Partial<GatewayEnv> = {}, max = 1000) {
  const seen: { target: string; path: string; auth: string | null; cookie: string | null }[] = [];
  const record = (target: string) => async (r: Request) => {
    seen.push({
      target,
      path: new URL(r.url).pathname,
      auth: r.headers.get('Authorization'),
      cookie: r.headers.get('Cookie'),
    });
    return target === 'assets'
      ? new Response('<html>Clear control', {
          headers: { 'Content-Security-Policy': "default-src 'self'" },
        })
      : Response.json({ ok: true }, { status: 202 });
  };
  const rate = limiter(max);
  const env: GatewayEnv = {
    ENVIRONMENT: 'staging',
    STAGING_AUTH_USERNAME: USER,
    STAGING_AUTH_PASSWORD: PASS,
    STAGING_BUILD: BUILD,
    AUTH_RATE_LIMITER: rate,
    ASSETS: { fetch: record('assets') },
    REGISTRATION: { fetch: record('registration') },
    ...overrides,
  };
  const go = (
    path: string,
    auth: string | null = GOOD,
    init: RequestInit & { ip?: string; scheme?: string } = {},
  ) => {
    const headers = new Headers(init.headers);
    if (auth !== null) headers.set('Authorization', auth);
    headers.set('CF-Connecting-IP', init.ip ?? '203.0.113.7');
    return handleGateway(
      new Request(`${init.scheme ?? 'https'}://briznex-web-staging.example.workers.dev${path}`, {
        ...init,
        headers,
      }),
      env,
    );
  };
  return { env, seen, go, rate };
}

const reachedContent = (seen: { target: string }[]) => seen.length > 0;

test('valid credentials reach the site; noindex, no-store and the build header are added', async () => {
  const { go, seen } = setup();
  const res = await go('/features');
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('X-Robots-Tag'), 'noindex, nofollow, noarchive');
  assert.equal(res.headers.get('Cache-Control'), 'private, no-store');
  assert.equal(res.headers.get('X-Staging-Build'), BUILD);
  assert.deepEqual(
    seen.map((s) => `${s.target} ${s.path}`),
    ['assets /features'],
  );
});

test('every path is refused without valid credentials, before any content is served', async () => {
  const paths = [
    '/',
    '/features',
    '/early-access/test-form',
    '/design-system',
    '/_next/static/chunks/main-1234.js',
    '/_next/static/media/inter.woff2',
    '/favicon.ico',
    '/robots.txt',
    '/no-such-page',
    '/api/v1/early-access/registrations',
  ];
  const cases: [string, string | null][] = [
    ['missing', null],
    ['wrong password', basic(USER, `${PASS}x`)],
    ['password prefix', basic(USER, PASS.slice(0, -1))],
    ['wrong username', basic('admin', PASS)],
    ['empty password', basic(USER, '')],
    ['swapped', basic(PASS, USER)],
    ['bearer scheme', `Bearer ${PASS}`],
    ['no colon', `Basic ${Buffer.from(USER + PASS).toString('base64')}`],
    ['not base64', 'Basic !!!'],
    ['oversized', `Basic ${'A'.repeat(2000)}`],
  ];
  for (const [label, auth] of cases)
    for (const path of paths) {
      const { go, seen } = setup();
      const res = await go(
        path,
        auth,
        path.startsWith('/api') ? { method: 'POST', body: '{}' } : {},
      );
      assert.equal(res.status, 401, `${label} ${path}`);
      assert.equal(
        res.headers.get('WWW-Authenticate'),
        'Basic realm="Briznex staging", charset="UTF-8"',
      );
      assert.equal(res.headers.get('X-Robots-Tag'), 'noindex, nofollow, noarchive');
      assert.equal(res.headers.get('X-Staging-Build'), null, 'build is shown only after sign-in');
      assert.doesNotMatch(await res.text(), /Clear control|ok/);
      assert.ok(!reachedContent(seen), `${label} ${path} reached a binding`);
    }
});

test('only the registration API path reaches the private Worker, without credentials or cookies', async () => {
  const { go, seen } = setup();
  const api = await go('/api/v1/early-access/registrations', GOOD, {
    method: 'POST',
    body: '{}',
    headers: { Cookie: 'a=b', 'Content-Type': 'application/json' },
  });
  assert.equal(api.status, 202);
  assert.equal((await go('/api/internal')).status, 404);
  assert.equal((await go('/api')).status, 404);
  assert.deepEqual(
    seen.map((s) => `${s.target} ${s.path}`),
    ['registration /api/v1/early-access/registrations'],
  );
  assert.equal(seen[0]?.auth, null, 'Authorization is stripped before forwarding');
  assert.equal(seen[0]?.cookie, null, 'cookies are stripped before forwarding');
  await go('/features');
  assert.equal(seen[1]?.auth, null, 'assets never see the credentials either');
});

test('missing, weak or placeholder configuration fails closed with a generic 503', async () => {
  for (const overrides of [
    { STAGING_AUTH_USERNAME: undefined },
    { STAGING_AUTH_PASSWORD: undefined },
    { STAGING_AUTH_PASSWORD: '' },
    { STAGING_AUTH_PASSWORD: 'short-password' },
    { STAGING_AUTH_PASSWORD: 'a'.repeat(40) },
    { STAGING_AUTH_USERNAME: 'has:colon' },
    { ENVIRONMENT: 'production' },
    { AUTH_RATE_LIMITER: undefined },
    { REGISTRATION: undefined },
    { ASSETS: undefined },
  ] as Partial<GatewayEnv>[]) {
    const { go, seen } = setup(overrides);
    const res = await go('/');
    assert.equal(res.status, 503, JSON.stringify(Object.keys(overrides)));
    assert.equal(res.headers.get('WWW-Authenticate'), null, 'no prompt when not configured');
    assert.equal(await res.text(), 'Staging is not configured.');
    assert.equal(seen.length, 0);
  }
});

test('repeated attempts are rate-limited per client IP before credentials are checked', async () => {
  const { go, seen, rate } = setup({}, 5);
  for (let i = 0; i < 5; i += 1)
    assert.equal((await go('/', basic(USER, `guess-${i}`))).status, 401);
  const blocked = await go('/', GOOD); // even the right password is refused once over the limit
  assert.equal(blocked.status, 429);
  assert.equal(blocked.headers.get('Retry-After'), '60');
  assert.equal(blocked.headers.get('X-Robots-Tag'), 'noindex, nofollow, noarchive');
  assert.equal(seen.length, 0);
  assert.equal(
    (await go('/', GOOD, { ip: '198.51.100.9' })).status,
    200,
    'other clients unaffected',
  );
  assert.deepEqual([...rate.keys.keys()], ['203.0.113.7', '198.51.100.9']);
});

test('a failing rate limiter fails closed', async () => {
  const { go, seen } = setup({
    AUTH_RATE_LIMITER: {
      limit: async () => {
        throw new Error('binding unavailable');
      },
    },
  });
  assert.equal((await go('/')).status, 503);
  assert.equal(seen.length, 0);
});

test('plain HTTP is redirected to HTTPS without a credential prompt', async () => {
  const { go, seen } = setup();
  const res = await go('/features?x=1', null, { scheme: 'http' });
  assert.equal(res.status, 301);
  assert.equal(
    res.headers.get('Location'),
    'https://briznex-web-staging.example.workers.dev/features?x=1',
  );
  assert.equal(res.headers.get('WWW-Authenticate'), null);
  assert.equal(seen.length, 0);
});

test('every gateway response carries baseline security headers; asset and API CSPs are kept', async () => {
  const { go } = setup();
  const page = await go('/features');
  assert.equal(page.headers.get('Content-Security-Policy'), "default-src 'self'");
  for (const res of [
    page,
    await go('/api/v1/early-access/registrations', GOOD, { method: 'POST', body: '{}' }),
    await go('/api/x'),
    await go('/', null),
  ]) {
    assert.equal(res.headers.get('X-Content-Type-Options'), 'nosniff');
    assert.equal(res.headers.get('X-Frame-Options'), 'DENY');
    assert.equal(res.headers.get('Referrer-Policy'), 'no-referrer');
    assert.equal(res.headers.get('Strict-Transport-Security'), 'max-age=31536000');
    assert.ok(res.headers.get('Permissions-Policy'));
  }
  const denied = await go('/', null);
  assert.equal(
    denied.headers.get('Content-Security-Policy'),
    "default-src 'none'; frame-ancestors 'none'",
  );
});

test('Basic credentials parse strictly, including UTF-8 and colons in the password', () => {
  assert.deepEqual(parseBasicAuth(basic('tester', 'p:ä:ss')), {
    username: 'tester',
    password: 'p:ä:ss',
  });
  assert.deepEqual(parseBasicAuth(`basic ${Buffer.from('u:p').toString('base64')}`), {
    username: 'u',
    password: 'p',
  });
  for (const bad of [null, '', 'Basic', 'Basic ===', 'Digest abc', `Basic ${'QQ=='.repeat(300)}`])
    assert.equal(parseBasicAuth(bad), null, String(bad));
  assert.equal(parseBasicAuth(`Basic ${Buffer.from([0xff, 0x3a, 0x41]).toString('base64')}`), null);
  assert.deepEqual(credentialProblems(USER, PASS), []);
  assert.equal(credentialProblems(undefined, undefined).length, 2);
});

test('the committed staging configuration carries no credentials and still fails closed', () => {
  const raw = readFileSync(new URL('../wrangler.staging.json', import.meta.url), 'utf8');
  const cfg = JSON.parse(raw);
  assert.equal(cfg.name, 'briznex-web-staging');
  assert.equal(cfg.preview_urls, false);
  assert.equal(cfg.assets.run_worker_first, true, 'every request, assets included, passes auth');
  assert.deepEqual(cfg.services, [
    { binding: 'REGISTRATION', service: 'briznex-registration-staging' },
  ]);
  assert.equal(cfg.vars.ENVIRONMENT, 'staging');
  assert.deepEqual(cfg.secrets.required, ['STAGING_AUTH_USERNAME', 'STAGING_AUTH_PASSWORD']);
  for (const key of Object.keys(cfg.vars))
    assert.doesNotMatch(key, /AUTH|PASS|SECRET|TOKEN|ACCESS_/, `${key} must not be a var`);
  assert.equal(cfg.routes, undefined, 'no custom domain routes before DNS approval');
  const ratelimit = cfg.ratelimits.find((r: { name: string }) => r.name === 'AUTH_RATE_LIMITER');
  assert.ok(ratelimit, 'the auth rate limiter is bound');
  assert.equal(ratelimit.simple.period, 60);
});

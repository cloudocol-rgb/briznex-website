import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { clearKeyCache } from './access-jwt.ts';
import { handleGateway, type GatewayEnv } from './gateway.ts';

const TEAM = 'https://briznex-test.cloudflareaccess.com';
const AUD = 'a'.repeat(64);
const NOW = Date.parse('2026-12-07T10:00:00.000Z');
const enc = (o: unknown) => Buffer.from(JSON.stringify(o)).toString('base64url');

const pair = (await crypto.subtle.generateKey(
  {
    name: 'RSASSA-PKCS1-v1_5',
    modulusLength: 2048,
    publicExponent: new Uint8Array([1, 0, 1]),
    hash: 'SHA-256',
  },
  true,
  ['sign', 'verify'],
)) as CryptoKeyPair;
const other = (await crypto.subtle.generateKey(
  {
    name: 'RSASSA-PKCS1-v1_5',
    modulusLength: 2048,
    publicExponent: new Uint8Array([1, 0, 1]),
    hash: 'SHA-256',
  },
  true,
  ['sign', 'verify'],
)) as CryptoKeyPair;
const jwk = {
  ...(await crypto.subtle.exportKey('jwk', pair.publicKey)),
  kid: 'k1',
  alg: 'RS256',
  use: 'sig',
};

async function token(claims: Record<string, unknown> = {}, key = pair.privateKey, kid = 'k1') {
  const h = enc({ alg: 'RS256', kid, typ: 'JWT' });
  const p = enc({
    iss: TEAM,
    aud: [AUD],
    exp: NOW / 1000 + 600,
    nbf: NOW / 1000 - 10,
    email: 'tester@example.com',
    ...claims,
  });
  const sig = await crypto.subtle.sign(
    'RSASSA-PKCS1-v1_5',
    key,
    new TextEncoder().encode(`${h}.${p}`),
  );
  return `${h}.${p}.${Buffer.from(sig).toString('base64url')}`;
}

function setup(overrides: Partial<GatewayEnv> = {}) {
  clearKeyCache();
  const seen: string[] = [];
  const env: GatewayEnv = {
    ENVIRONMENT: 'staging',
    ACCESS_TEAM_DOMAIN: TEAM,
    ACCESS_AUD: AUD,
    ASSETS: {
      fetch: async (r) => (seen.push(`assets ${new URL(r.url).pathname}`), new Response('<html>')),
    },
    REGISTRATION: {
      fetch: async (r) => (
        seen.push(`registration ${new URL(r.url).pathname}`),
        Response.json({ ok: true }, { status: 202 })
      ),
    },
    ...overrides,
  };
  const certsFetch = (async (url: string) => {
    seen.push(`certs ${url}`);
    return Response.json({ keys: [jwk] });
  }) as unknown as typeof fetch;
  const go = async (path: string, jwt?: string | null) =>
    handleGateway(
      new Request(
        `https://briznex-web-staging.example.workers.dev${path}`,
        jwt ? { headers: { 'Cf-Access-Jwt-Assertion': jwt } } : {},
      ),
      env,
      { fetch: certsFetch, now: () => NOW },
    );
  return { env, seen, go };
}

test('a valid Access token reaches the site; noindex and no-store are added', async () => {
  const { go, seen } = setup();
  const res = await go('/features', await token());
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('X-Robots-Tag'), 'noindex, nofollow, noarchive');
  assert.equal(res.headers.get('Cache-Control'), 'private, no-store');
  assert.ok(seen.includes(`certs ${TEAM}/cdn-cgi/access/certs`));
  assert.ok(seen.includes('assets /features'));
});

test('requests without a valid Access token are denied before any content is served', async () => {
  const cases: [string, string | null][] = [
    ['missing', null],
    ['garbage', 'not.a.jwt'],
    ['wrong key', await token({}, other.privateKey)],
    ['unknown kid', await token({}, pair.privateKey, 'k9')],
    ['wrong audience', await token({ aud: ['b'.repeat(64)] })],
    ['wrong issuer', await token({ iss: 'https://evil.cloudflareaccess.com' })],
    ['expired', await token({ exp: NOW / 1000 - 3600 })],
    ['not yet valid', await token({ nbf: NOW / 1000 + 3600 })],
  ];
  for (const [label, jwt] of cases) {
    const { go, seen } = setup();
    const res = await go('/early-access/test-form', jwt);
    assert.equal(res.status, 403, label);
    assert.equal(res.headers.get('X-Robots-Tag'), 'noindex, nofollow, noarchive');
    assert.ok(!seen.some((s) => s.startsWith('assets') || s.startsWith('registration')), label);
  }
});

test('only the registration API path reaches the private registration Worker', async () => {
  const { go, seen } = setup();
  const jwt = await token();
  assert.equal((await go('/api/v1/early-access/registrations', jwt)).status, 202);
  assert.equal((await go('/api/internal', jwt)).status, 404);
  assert.equal((await go('/api', jwt)).status, 404);
  assert.deepEqual(
    seen.filter((s) => !s.startsWith('certs')),
    ['registration /api/v1/early-access/registrations'],
  );
});

test('unconfigured or placeholder settings fail closed', async () => {
  const jwt = await token();
  for (const overrides of [
    { ACCESS_TEAM_DOMAIN: 'https://REPLACE_WITH_TEAM_NAME.cloudflareaccess.com' },
    { ACCESS_AUD: 'REPLACE_WITH_ACCESS_APPLICATION_AUD' },
    { ENVIRONMENT: 'production' },
    { REGISTRATION: undefined },
  ] as Partial<GatewayEnv>[]) {
    const { go, seen } = setup(overrides);
    const res = await go('/', jwt);
    assert.equal(res.status, 503);
    assert.equal(seen.length, 0);
  }
});

test('the committed staging configuration is protected and still fails closed', () => {
  const cfg = JSON.parse(
    readFileSync(new URL('../wrangler.staging.json', import.meta.url), 'utf8'),
  );
  assert.equal(cfg.name, 'briznex-web-staging');
  assert.equal(cfg.preview_urls, false);
  assert.equal(cfg.assets.run_worker_first, true, 'every request passes the Access check');
  assert.deepEqual(cfg.services, [
    { binding: 'REGISTRATION', service: 'briznex-registration-staging' },
  ]);
  assert.equal(cfg.vars.ENVIRONMENT, 'staging');
  assert.match(cfg.vars.ACCESS_AUD, /REPLACE_WITH_/);
  assert.equal(cfg.routes, undefined, 'no custom domain routes before DNS approval');
});

test('every gateway response carries baseline security headers; asset and API CSPs are kept', async () => {
  const { go, env } = setup();
  env.ASSETS = {
    fetch: async () =>
      new Response('<html>', { headers: { 'Content-Security-Policy': "default-src 'self'" } }),
  };
  const jwt = await token();
  const page = await go('/features', jwt);
  assert.equal(page.headers.get('Content-Security-Policy'), "default-src 'self'");
  for (const res of [
    page,
    await go('/api/v1/early-access/registrations', jwt),
    await go('/api/x', jwt),
    await go('/', null),
  ]) {
    assert.equal(res.headers.get('X-Content-Type-Options'), 'nosniff');
    assert.equal(res.headers.get('X-Frame-Options'), 'DENY');
    assert.equal(res.headers.get('Referrer-Policy'), 'no-referrer');
    assert.ok(res.headers.get('Permissions-Policy'));
  }
  const denied = await go('/', null);
  assert.equal(
    denied.headers.get('Content-Security-Policy'),
    "default-src 'none'; frame-ancestors 'none'",
  );
});

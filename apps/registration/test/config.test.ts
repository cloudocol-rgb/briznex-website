import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseConfig, type Env } from '../src/config.ts';
import { checkConfig, readWranglerConfig } from '../scripts/check-config.ts';
import { body, count, harness, localEnv } from './helpers/fixtures.ts';
import { createTestDb } from './helpers/d1-sqlite.ts';

const binding = { limit: async () => ({ success: true }) };
const deployed = (env: Partial<Env>): Env =>
  localEnv(createTestDb(), {
    CLIENT_RATE_LIMITER: binding,
    ENDPOINT_RATE_LIMITER: binding,
    ...env,
  });

test('the local configuration is valid', () => {
  assert.equal(parseConfig(localEnv(createTestDb())).ok, true);
});

test('missing configuration fails closed with a generic 503', async () => {
  for (const missing of [
    'ALLOWED_ORIGINS',
    'TURNSTILE_MODE',
    'PRIVACY_NOTICE_VERSION',
    'NOTIFY_RECIPIENT',
    'DB',
    'ENVIRONMENT',
    'RETENTION_REGISTRATION_DAYS',
  ] as const) {
    const h = harness({ [missing]: undefined });
    const res = await h.post(body());
    assert.equal(res.status, 503, missing);
    assert.equal(await res.text(), '{"ok":false,"error":"temporarily_unavailable"}');
    if (missing !== 'DB') assert.equal(count(h.db, 'registrations'), 0);
  }
});

test('simulated verification and failure injection cannot run outside local', () => {
  for (const environment of ['staging', 'production']) {
    const r = parseConfig(
      deployed({ ENVIRONMENT: environment, ALLOWED_ORIGINS: 'https://staging.briznex.com' }),
    );
    assert.equal(r.ok, false);
    if (!r.ok) assert.ok(r.problems.includes('turnstile_simulated_outside_local'));
  }
  const r = parseConfig(
    deployed({
      ENVIRONMENT: 'staging',
      ALLOWED_ORIGINS: 'https://staging.briznex.com',
      TURNSTILE_MODE: 'live',
      TURNSTILE_SECRET_KEY: 'x',
      TURNSTILE_EXPECTED_HOSTNAMES: 'staging.briznex.com',
      NOTIFY_SIMULATE_FAILURE: 'always',
    }),
  );
  assert.ok(!r.ok && r.problems.includes('notify_failure_injection_outside_local'));
});

test('live Turnstile requires a secret; dummy test secrets are refused in production', () => {
  const r1 = parseConfig(
    deployed({
      ENVIRONMENT: 'staging',
      ALLOWED_ORIGINS: 'https://staging.briznex.com',
      TURNSTILE_MODE: 'live',
      TURNSTILE_EXPECTED_HOSTNAMES: 'staging.briznex.com',
    }),
  );
  assert.ok(!r1.ok && r1.problems.includes('turnstile_secret_missing'));
  const r2 = parseConfig(
    deployed({
      ENVIRONMENT: 'production',
      ALLOWED_ORIGINS: 'https://briznex.com',
      TURNSTILE_MODE: 'live',
      TURNSTILE_SECRET_KEY: '1x0000000000000000000000000000000AA',
      TURNSTILE_EXPECTED_HOSTNAMES: 'briznex.com',
    }),
  );
  assert.ok(!r2.ok && r2.problems.includes('turnstile_test_secret_in_production'));
});

test('staging with live Turnstile, bindings and the simulated provider is valid (WP-07C shape)', () => {
  const r = parseConfig(
    deployed({
      ENVIRONMENT: 'staging',
      ALLOWED_ORIGINS: 'https://staging.briznex.com',
      TURNSTILE_MODE: 'live',
      TURNSTILE_SECRET_KEY: '1x0000000000000000000000000000000AA',
      TURNSTILE_EXPECTED_HOSTNAMES: 'staging.briznex.com',
    }),
  );
  assert.equal(r.ok, true);
});

test('production cannot accept registrations until privacy decisions and a real provider are approved', () => {
  const r = parseConfig(
    deployed({
      ENVIRONMENT: 'production',
      ALLOWED_ORIGINS: 'https://briznex.com',
      TURNSTILE_MODE: 'live',
      TURNSTILE_SECRET_KEY: 'real-looking',
      TURNSTILE_EXPECTED_HOSTNAMES: 'briznex.com',
    }),
  );
  assert.ok(!r.ok);
  if (!r.ok) {
    assert.ok(r.problems.includes('privacy_decisions_not_approved'));
    assert.ok(r.problems.includes('notify_simulated_in_production'));
  }
});

test('origins must suit the environment', () => {
  const r1 = parseConfig(
    deployed({ ENVIRONMENT: 'production', ALLOWED_ORIGINS: 'http://localhost:3000' }),
  );
  assert.ok(!r1.ok && r1.problems.includes('allowed_origins_invalid_for_environment'));
  const r2 = parseConfig(localEnv(createTestDb(), { ALLOWED_ORIGINS: 'https://briznex.com' }));
  assert.ok(!r2.ok && r2.problems.includes('allowed_origins_invalid_for_environment'));
  const r3 = parseConfig(localEnv(createTestDb(), { ALLOWED_ORIGINS: 'http://localhost:3000/' }));
  assert.equal(r3.ok, false);
});

test('staging and production require rate-limit bindings (no in-memory fallback)', () => {
  const r = parseConfig(
    localEnv(createTestDb(), {
      ENVIRONMENT: 'staging',
      ALLOWED_ORIGINS: 'https://staging.briznex.com',
      TURNSTILE_MODE: 'live',
      TURNSTILE_SECRET_KEY: 'x',
      TURNSTILE_EXPECTED_HOSTNAMES: 'staging.briznex.com',
    }),
  );
  assert.ok(!r.ok && r.problems.includes('rate_limit_bindings_missing'));
});

test('wrangler.jsonc keeps environments isolated and is not deployable with placeholders', () => {
  const config = readWranglerConfig();
  assert.deepEqual(checkConfig(config), []);
  assert.ok(checkConfig(config, 'production').some((p) => p.includes('placeholder')));
  assert.ok(checkConfig(config, 'staging').some((p) => p.includes('placeholder')));
  const shared = structuredClone(config);
  shared.env.staging!.d1_databases![0]!.database_id =
    shared.env.production!.d1_databases![0]!.database_id;
  assert.ok(checkConfig(shared).some((p) => p.includes('same database')));
  const opened = structuredClone(config);
  opened.env.production!.vars!.REGISTRATION_OPEN = 'true';
  assert.ok(checkConfig(opened).some((p) => p.includes('closed')));
});

test('the committed production and staging variables would fail closed today', () => {
  const config = readWranglerConfig();
  for (const name of ['staging', 'production'] as const) {
    const vars = config.env[name]!.vars!;
    const r = parseConfig(
      deployed({ ...vars, TURNSTILE_SECRET_KEY: 'placeholder-secret' } as Partial<Env>),
    );
    if (name === 'production') assert.equal(r.ok, false);
    assert.equal(vars.REGISTRATION_OPEN, 'false');
  }
});

test('placeholder values fail closed and block deployment', () => {
  const r = parseConfig(localEnv(createTestDb(), { NOTIFY_RECIPIENT: 'REPLACE_WITH_RECIPIENT' }));
  assert.ok(!r.ok && r.problems.includes('placeholder_value'));
  const config = readWranglerConfig();
  const staging = checkConfig(config, 'staging');
  assert.ok(staging.some((p) => p.includes('REPLACE_WITH_ placeholders')));
  assert.ok(checkConfig(config, 'production').some((p) => p.includes('not authorised')));
});

test('the staging registration Worker has no public URL of its own', () => {
  const config = readWranglerConfig();
  const s = config.env.staging!;
  assert.equal(s.workers_dev, false);
  assert.equal(s.preview_urls, false);
  assert.equal(s.routes, undefined);
  assert.equal(s.d1_databases?.[0]?.database_name, 'briznex-leads-staging');
  const exposed = structuredClone(config);
  exposed.env.staging!.preview_urls = true;
  assert.ok(checkConfig(exposed).some((p) => p.includes('no public URL')));
});

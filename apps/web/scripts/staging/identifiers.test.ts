import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { applyToRegistration, checkTargets, validateIdentifiers } from './identifiers.ts';
import { waitForBuild } from './readiness.ts';
import { buildSecrets } from './write-secrets.ts';

const web = readFileSync(new URL('../../wrangler.staging.json', import.meta.url), 'utf8');
const reg = readFileSync(new URL('../../../registration/wrangler.jsonc', import.meta.url), 'utf8');
// Synthetic identifiers and credentials in the documented formats; none belongs to a real resource.
const ids = {
  databaseId: '00000000-1111-4222-8333-444444444444',
  turnstileSiteKey: '0x4AAAAAAAsyntheticKey01',
};
const PASS = 'Zq7-synthetic-test-password-Hk3m9Pw2';

test('identifier formats are enforced per mode', () => {
  assert.deepEqual(validateIdentifiers(ids, 'deploy'), []);
  assert.deepEqual(validateIdentifiers({ databaseId: ids.databaseId }, 'database'), []);
  assert.match(validateIdentifiers({}, 'database').join(), /STAGING_D1_DATABASE_ID is not set/);
  assert.match(
    validateIdentifiers(
      { ...ids, databaseId: 'REPLACE_WITH_STAGING_DATABASE_ID' },
      'database',
    ).join(),
    /UUID/,
  );
  assert.match(validateIdentifiers({ databaseId: ids.databaseId }, 'deploy').join(), /SITE_KEY/);
  assert.match(
    validateIdentifiers({ ...ids, turnstileSiteKey: '1x00000000000000000000AA' }, 'deploy').join(),
    /test key/,
  );
});

test('identifiers fill placeholders only, and refuse a conflicting committed value', () => {
  const r = applyToRegistration(reg, ids);
  assert.match(r, new RegExp(`"database_id": "${ids.databaseId}"`));
  assert.doesNotMatch(r, /REPLACE_WITH_STAGING_DATABASE_ID/);
  assert.equal(applyToRegistration(r, ids), r); // idempotent
  assert.throws(() =>
    applyToRegistration(r, { ...ids, databaseId: ids.databaseId.replace('0', '9') }),
  );
});

test('only the two staging Workers can be targeted, with credentials as secrets only', () => {
  const r = applyToRegistration(reg, ids);
  const edit = (patch: Record<string, unknown>) => JSON.stringify({ ...JSON.parse(web), ...patch });
  assert.deepEqual(checkTargets(web, r), []);
  assert.match(checkTargets(edit({ name: 'briznex-website' }), r).join(), /refusing to deploy/);
  assert.match(checkTargets(edit({ routes: [{ pattern: 'briznex.com/*' }] }), r).join(), /routes/);
  assert.match(
    checkTargets(
      edit({ services: [{ binding: 'REGISTRATION', service: 'briznex-registration-production' }] }),
      r,
    ).join(),
    /REGISTRATION binding/,
  );
  assert.match(
    checkTargets(edit({ vars: { ENVIRONMENT: 'staging', STAGING_AUTH_PASSWORD: 'x' } }), r).join(),
    /must not be a plain var/,
  );
  assert.match(
    checkTargets(edit({ vars: { ENVIRONMENT: 'staging', ACCESS_AUD: 'x' } }), r).join(),
    /must not be a plain var/,
  );
  assert.match(checkTargets(edit({ secrets: { required: [] } }), r).join(), /secrets.required/);
  assert.match(checkTargets(edit({ ratelimits: [] }), r).join(), /AUTH_RATE_LIMITER/);
  assert.match(
    checkTargets(
      edit({
        ratelimits: [
          { name: 'AUTH_RATE_LIMITER', namespace_id: '1101', simple: { limit: 120, period: 60 } },
        ],
      }),
      r,
    ).join(),
    /share a namespace/,
  );
  assert.match(
    checkTargets(
      edit({ assets: { ...JSON.parse(web).assets, run_worker_first: false } }),
      r,
    ).join(),
    /run_worker_first/,
  );
  assert.match(
    checkTargets(
      web,
      r.replace('"name": "briznex-registration"', '"name": "briznex-website"'),
    ).join(),
    /registration staging Worker/,
  );
});

test('secrets files are validated and never accept weak or test values', () => {
  const ok = buildSecrets('auth', { STAGING_AUTH_USERNAME: 'tester', STAGING_AUTH_PASSWORD: PASS });
  assert.deepEqual(ok.problems, []);
  assert.deepEqual(Object.keys(ok.secrets), ['STAGING_AUTH_USERNAME', 'STAGING_AUTH_PASSWORD']);
  assert.match(buildSecrets('auth', {}).problems.join(), /USERNAME.*missing.*PASSWORD.*missing/);
  assert.match(
    buildSecrets('auth', {
      STAGING_AUTH_USERNAME: 'tester',
      STAGING_AUTH_PASSWORD: 'short',
    }).problems.join(),
    /32/,
  );
  assert.match(
    buildSecrets('auth', {
      STAGING_AUTH_USERNAME: 'synthetic',
      STAGING_AUTH_PASSWORD: PASS,
    }).problems.join(),
    /must not contain the username/,
  );
  assert.deepEqual(buildSecrets('turnstile', { TURNSTILE_SECRET_KEY: '0xsynthetic' }).problems, []);
  assert.match(buildSecrets('turnstile', {}).problems.join(), /missing/);
  assert.match(
    buildSecrets('turnstile', {
      TURNSTILE_SECRET_KEY: '1x0000000000000000000000000000000AA',
    }).problems.join(),
    /test secret/,
  );
});

test('readiness waits a bounded number of times for the expected build, and no longer', async () => {
  const sleeps: number[] = [];
  const sleep = async (ms: number) => void sleeps.push(ms);
  const want = 'b'.repeat(40);
  const answers = [
    { status: 0, build: null },
    { status: 503, build: null },
    { status: 200, build: 'a'.repeat(40) },
    { status: 200, build: want },
  ];
  let i = 0;
  const ready = await waitForBuild({
    probe: async () => answers[i++] ?? { status: 200, build: want },
    expected: want,
    delayMs: 5,
    sleep,
  });
  assert.deepEqual(ready, {
    ready: true,
    attempts: 4,
    last: 'status 200, build ' + 'a'.repeat(40),
  });
  assert.deepEqual(sleeps, [5, 5, 5]);

  const never = await waitForBuild({
    probe: async () => {
      throw new Error('ENOTFOUND');
    },
    expected: want,
    attempts: 3,
    delayMs: 1,
    sleep: async () => {},
  });
  assert.deepEqual(never, { ready: false, attempts: 3, last: 'error ENOTFOUND' });

  let calls = 0;
  await waitForBuild({
    probe: async () => (calls++, { status: 401, build: null }),
    expected: want,
    attempts: 500,
    delayMs: 0,
    sleep: async () => {},
  });
  assert.equal(calls, 30, 'attempts are capped');
});

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { applyToRegistration, checkWebTarget, validateIdentifiers } from './identifiers.ts';
import { waitForBuild } from './readiness.ts';

const web = readFileSync(new URL('../../wrangler.staging.json', import.meta.url), 'utf8');
const reg = readFileSync(new URL('../../../registration/wrangler.jsonc', import.meta.url), 'utf8');
// Synthetic identifier in the documented format; it belongs to no real resource.
const ids = { databaseId: '00000000-1111-4222-8333-444444444444' };

test('the D1 database identifier format is enforced (provisioning)', () => {
  assert.deepEqual(validateIdentifiers(ids), []);
  assert.match(validateIdentifiers({}).join(), /STAGING_D1_DATABASE_ID is not set/);
  assert.match(
    validateIdentifiers({ databaseId: 'REPLACE_WITH_STAGING_DATABASE_ID' }).join(),
    /UUID/,
  );
});

test('the database ID fills the staging placeholder only, and refuses a conflicting value', () => {
  const r = applyToRegistration(reg, ids);
  assert.match(r, new RegExp(`"database_id": "${ids.databaseId}"`));
  assert.doesNotMatch(r, /REPLACE_WITH_STAGING_DATABASE_ID/);
  assert.equal(applyToRegistration(r, ids), r); // idempotent
  assert.throws(() => applyToRegistration(r, { databaseId: ids.databaseId.replace('0', '9') }));
});

test('the public staging preview is briznex-web-staging, static assets only', () => {
  const edit = (patch: Record<string, unknown>) => JSON.stringify({ ...JSON.parse(web), ...patch });
  assert.deepEqual(checkWebTarget(web), []);
  assert.match(checkWebTarget(edit({ name: 'briznex-website' })).join(), /refusing to deploy/);
  assert.match(checkWebTarget(edit({ main: 'worker/gateway.ts' })).join(), /"main" is not allowed/);
  assert.match(
    checkWebTarget(
      edit({ services: [{ binding: 'REGISTRATION', service: 'briznex-registration-staging' }] }),
    ).join(),
    /"services" is not allowed/,
  );
  assert.match(checkWebTarget(edit({ routes: [{ pattern: 'briznex.com/*' }] })).join(), /routes/);
  assert.match(checkWebTarget(edit({ vars: { A: 'b' } })).join(), /"vars" is not allowed/);
  assert.match(checkWebTarget(edit({ secrets: { required: ['X'] } })).join(), /"secrets"/);
  assert.match(checkWebTarget(edit({ ratelimits: [] })).join(), /"ratelimits"/);
  assert.match(checkWebTarget(edit({ preview_urls: true })).join(), /preview URLs/);
  const assets = JSON.parse(web).assets as Record<string, unknown>;
  assert.match(
    checkWebTarget(edit({ assets: { ...assets, run_worker_first: true } })).join(),
    /no Worker script/,
  );
  assert.match(checkWebTarget(edit({ assets: { ...assets, directory: '.' } })).join(), /\.\/out/);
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
    last: `status 200, build ${'a'.repeat(40)} (expected ${want})`,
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

test('readiness requires consecutive confirmations and reports expected and received builds', async () => {
  const want = 'a'.repeat(40);
  const old = 'b'.repeat(40);
  // New build seen, then an edge still serving the old one, then three in a row.
  const seq = [want, old, want, want, want];
  let i = 0;
  const lines: string[] = [];
  const sleeps: number[] = [];
  const ready = await waitForBuild({
    probe: async () => ({ status: 200, build: seq[i++] ?? want, detail: 'cf-ray test' }),
    expected: want,
    attempts: 10,
    delayMs: 7,
    confirmations: 3,
    confirmDelayMs: 2,
    sleep: async (ms) => void sleeps.push(ms),
    log: (l) => lines.push(l),
  });
  assert.equal(ready.ready, true);
  assert.equal(ready.attempts, 5, 'the mismatch reset the count');
  assert.deepEqual(sleeps, [2, 7, 2, 2], 'short pauses while confirming, normal after a miss');
  assert.match(lines[1]!, new RegExp(`build ${old} \\(expected ${want}\\); cf-ray test`));
  assert.match(lines[1]!, /confirmed 0\/3/);

  // A rollout that never settles within the bound is reported as not ready, with both builds.
  let n = 0;
  const flap = await waitForBuild({
    probe: async () => ({ status: 200, build: n++ % 2 ? old : want }),
    expected: want,
    attempts: 6,
    delayMs: 0,
    confirmations: 2,
    sleep: async () => {},
  });
  assert.equal(flap.ready, false);
  assert.match(flap.last, new RegExp(`build ${old} \\(expected ${want}\\)`));
});

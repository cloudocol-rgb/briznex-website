import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createLiveVerifier, SITEVERIFY_URL } from '../src/verification.ts';
import { body, count, harness } from './helpers/fixtures.ts';

const json = async (r: Response) => (await r.json()) as Record<string, unknown>;

test('simulated verification: missing, invalid, expired and replayed tokens are rejected (403)', async () => {
  const h = harness();
  for (const turnstileToken of [undefined, '', 'sim-fail', 'garbage', 'sim-expired']) {
    const res = await h.post(body({ turnstileToken }));
    assert.equal(res.status, 403, String(turnstileToken));
    assert.deepEqual(await json(res), { ok: false, error: 'verification_failed' });
  }
  assert.equal((await h.post(body({ turnstileToken: 'sim-pass:once' }))).status, 202);
  const replay = await h.post(
    body({ email: 'other@example.com', turnstileToken: 'sim-pass:once' }),
  );
  assert.equal(replay.status, 403);
  assert.equal(count(h.db, 'registrations'), 1);
});

test('provider outage fails closed with 503', async () => {
  const h = harness();
  const res = await h.post(body({ turnstileToken: 'sim-unavailable' }));
  assert.equal(res.status, 503);
  assert.equal(res.headers.get('Retry-After'), '120');
  assert.equal(count(h.db, 'registrations'), 0);
});

type Reply = Record<string, unknown> | 'timeout' | 'http500';
function liveWith(replies: Reply[], now = '2026-12-07T10:00:00.000Z') {
  const calls: URLSearchParams[] = [];
  const fetchMock = (async (url: string, init: RequestInit) => {
    assert.equal(url, SITEVERIFY_URL);
    calls.push(init.body as URLSearchParams);
    const reply = replies.shift() ?? { success: false, 'error-codes': ['internal-error'] };
    if (reply === 'timeout') throw new DOMException('The operation timed out.', 'TimeoutError');
    if (reply === 'http500') return new Response('oops', { status: 500 });
    return Response.json(reply);
  }) as unknown as typeof fetch;
  const verifier = createLiveVerifier({
    secret: 'test-secret',
    expectedHostnames: ['briznex.com'],
    expectedAction: 'early_access',
    fetch: fetchMock,
    now: () => new Date(now),
    randomId: () => 'idem-1',
  });
  return { verifier, calls };
}
const good = {
  success: true,
  hostname: 'briznex.com',
  action: 'early_access',
  challenge_ts: '2026-12-07T09:59:00.000Z',
};

test('live adapter: valid token passes; secret, token and idempotency key are sent; no IP', async () => {
  const { verifier, calls } = liveWith([good]);
  assert.deepEqual(await verifier.verify('tok'), { ok: true });
  assert.equal(calls[0]?.get('secret'), 'test-secret');
  assert.equal(calls[0]?.get('response'), 'tok');
  assert.equal(calls[0]?.get('idempotency_key'), 'idem-1');
  assert.equal(calls[0]?.has('remoteip'), false);
});

test('live adapter: each failure mode maps to the right outcome', async () => {
  const cases: [Reply[], string][] = [
    [[{ success: false, 'error-codes': ['timeout-or-duplicate'] }], 'expired_or_replayed'],
    [[{ success: false, 'error-codes': ['invalid-input-response'] }], 'invalid'],
    [[{ success: false, 'error-codes': ['invalid-input-secret'] }], 'misconfigured'],
    [[{ success: false, 'error-codes': ['bad-request'] }], 'misconfigured'],
    [[{ ...good, hostname: 'evil.example' }], 'hostname_mismatch'],
    [[{ ...good, action: 'login' }], 'action_mismatch'],
    [[{ ...good, challenge_ts: '2026-12-07T09:50:00.000Z' }], 'stale'],
    [['timeout', 'timeout'], 'unavailable'],
    [['http500', 'http500'], 'unavailable'],
    [
      [
        { success: false, 'error-codes': ['internal-error'] },
        { success: false, 'error-codes': ['internal-error'] },
      ],
      'unavailable',
    ],
  ];
  for (const [replies, reason] of cases) {
    const { verifier } = liveWith(replies);
    assert.deepEqual(await verifier.verify('tok'), { ok: false, reason }, reason);
  }
  const { verifier } = liveWith([]);
  assert.deepEqual(await verifier.verify(null), { ok: false, reason: 'missing' });
});

test('live adapter retries once after a timeout with the same idempotency key', async () => {
  const { verifier, calls } = liveWith(['timeout', good]);
  assert.deepEqual(await verifier.verify('tok'), { ok: true });
  assert.equal(calls.length, 2);
  assert.equal(calls[0]?.get('idempotency_key'), calls[1]?.get('idempotency_key'));
});

test('live adapter: an internal-error retry reuses the key; separate verifications use new keys', async () => {
  const calls: URLSearchParams[] = [];
  let n = 0;
  const fetchMock = (async (_url: string, init: RequestInit) => {
    calls.push(init.body as URLSearchParams);
    return Response.json(
      calls.length === 1
        ? { success: false, 'error-codes': ['internal-error'] }
        : {
            success: true,
            hostname: 'briznex.com',
            action: 'early_access',
            challenge_ts: '2026-12-07T09:59:30.000Z',
          },
    );
  }) as unknown as typeof fetch;
  const verifier = createLiveVerifier({
    secret: 's',
    expectedHostnames: ['briznex.com'],
    expectedAction: 'early_access',
    fetch: fetchMock,
    now: () => new Date('2026-12-07T10:00:00.000Z'),
    randomId: () => `key-${(n += 1)}`,
  });
  assert.deepEqual(await verifier.verify('token-a'), { ok: true });
  assert.equal(calls[0]?.get('idempotency_key'), 'key-1');
  assert.equal(calls[1]?.get('idempotency_key'), 'key-1', 'retry reuses the key');
  await verifier.verify('token-b');
  assert.equal(calls[2]?.get('idempotency_key'), 'key-2', 'a new verification gets a new key');
});

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseConfig } from '../src/config.ts';
import {
  backoffSeconds,
  processOutbox,
  type NotificationProvider,
  type SendResult,
} from '../src/notifications.ts';
import { body, harness } from './helpers/fixtures.ts';

const outbox = (h: ReturnType<typeof harness>) =>
  h.db.raw
    .prepare(
      'SELECT status, attempts, next_attempt_at, last_error, sent_at FROM notification_outbox',
    )
    .get() as Record<string, unknown>;

function scripted(results: SendResult[], calls: string[] = []): NotificationProvider {
  return {
    async send(m) {
      calls.push(m.idempotencyKey);
      return results.shift() ?? { ok: true };
    },
  };
}

test('a new registration creates its outbox row in the same transaction and is notified', async () => {
  const h = harness();
  await h.post(body());
  assert.ok(['pending', 'processing'].includes(String(outbox(h).status)));
  await h.settle();
  assert.equal(outbox(h).status, 'sent');
  assert.equal(h.sent.length, 1);
});

test('notification content is minimal: no email, phone, free text or consent', async () => {
  const h = harness();
  await h.post(
    body({
      fullName: 'Alex Example',
      phone: '+977 9800000000',
      challenge: 'Private challenge',
      marketingOptIn: true,
    }),
  );
  await h.settle();
  const m = h.sent[0]!;
  assert.equal(m.to, 'registrations@example.invalid');
  assert.match(
    m.text,
    /^Reference: [0-9a-f-]{36}\nFirst name: Alex\nBusiness: Example Traders\nBusiness type: Wholesaler\nReceived: 2026-12-07T10:00:00.000Z$/,
  );
  for (const absent of [
    'gmail',
    '9800000000',
    'Private challenge',
    'Example\nBusiness',
    'marketing',
    'consent',
  ])
    assert.ok(!m.text.includes(absent), absent);
});

test('if the outbox insert fails, the registration is not stored either (atomic batch)', async () => {
  const h = harness();
  h.db.raw.exec(
    "CREATE TRIGGER block_outbox BEFORE INSERT ON notification_outbox BEGIN SELECT RAISE(ABORT, 'blocked'); END",
  );
  const res = await h.post(body());
  assert.equal(res.status, 503);
  assert.equal(
    Number((h.db.raw.prepare('SELECT count(*) n FROM registrations').get() as { n: number }).n),
    0,
  );
});

test('notification failure never loses the registration; retries use backoff, then succeed', async () => {
  const calls: string[] = [];
  const h = harness(
    {},
    scripted([{ ok: false, retryable: true, code: 'provider_down' }, { ok: true }], calls),
  );
  assert.equal((await h.post(body())).status, 202);
  await h.settle();
  let row = outbox(h);
  assert.equal(row.status, 'pending');
  assert.equal(row.attempts, 1);
  assert.equal(row.last_error, 'provider_down');
  assert.equal(row.next_attempt_at, '2026-12-07T10:01:00.000Z'); // base 60 s, jitter 0
  await h.scheduled(); // not due yet
  assert.equal(calls.length, 1);
  h.clock.t += 60_000;
  await h.scheduled();
  row = outbox(h);
  assert.equal(row.status, 'sent');
  assert.equal(calls.length, 2);
  assert.equal(calls[0], calls[1], 'same idempotency key on retry');
});

test('after the maximum attempts a notification is marked failed for recovery', async () => {
  const h = harness(
    { NOTIFY_MAX_ATTEMPTS: '3' },
    scripted(Array(5).fill({ ok: false, retryable: true, code: 'down' })),
  );
  await h.post(body());
  await h.settle();
  for (let i = 0; i < 4; i += 1) {
    h.clock.t += 3_600_000;
    await h.scheduled();
  }
  const row = outbox(h);
  assert.equal(row.status, 'failed');
  assert.equal(row.attempts, 3);
  assert.equal(h.db.raw.prepare('SELECT count(*) n FROM registrations').get()!.n, 1);
});

test('non-retryable errors fail immediately', async () => {
  const h = harness({}, scripted([{ ok: false, retryable: false, code: 'rejected_recipient' }]));
  await h.post(body());
  await h.settle();
  assert.equal(outbox(h).status, 'failed');
});

test('repeat processing never re-sends a delivered notification', async () => {
  const calls: string[] = [];
  const h = harness({}, scripted([], calls));
  await h.post(body());
  await h.settle();
  for (let i = 0; i < 3; i += 1) {
    h.clock.t += 3_600_000;
    await h.scheduled();
  }
  assert.equal(calls.length, 1);
});

test('concurrent processors cannot claim the same row; expired leases are reclaimed', async () => {
  const h = harness();
  h.db.failNext(false);
  await h.post(body());
  await h.settle();
  h.db.raw
    .prepare("UPDATE notification_outbox SET status='pending', sent_at=NULL, attempts=0")
    .run();
  const parsed = parseConfig(h.env);
  assert.ok(parsed.ok);
  const cfg = parsed.ok ? parsed.config.notify : (undefined as never);
  let sends = 0;
  const slow: NotificationProvider = {
    async send() {
      sends += 1;
      return { ok: true };
    },
  };
  const [a, b] = await Promise.all([
    processOutbox(h.db, slow, cfg, h.deps),
    processOutbox(h.db, slow, cfg, h.deps),
  ]);
  assert.equal(a.claimed + b.claimed, 1);
  assert.equal(sends, 1);

  // A processor that crashed mid-send leaves a lease; it is reclaimed once the lease expires.
  const h2 = harness();
  await h2.post(body());
  await h2.settle();
  h2.db.raw
    .prepare(
      "UPDATE notification_outbox SET status='processing', attempts=1, claim_id='dead', lease_until='2026-12-07T10:02:00.000Z'",
    )
    .run();
  await h2.scheduled();
  assert.equal(outbox(h2).status, 'processing');
  h2.clock.t += 180_000;
  await h2.scheduled();
  assert.equal(outbox(h2).status, 'sent');
  assert.equal(outbox(h2).attempts, 2);
});

test('backoff doubles per attempt and is capped', () => {
  const cfg = { backoffBaseSeconds: 60, backoffMaxSeconds: 600 } as Parameters<
    typeof backoffSeconds
  >[1];
  assert.deepEqual(
    [1, 2, 3, 4, 5, 6].map((n) => backoffSeconds(n, cfg, () => 0)),
    [60, 120, 240, 480, 600, 600],
  );
  assert.equal(
    backoffSeconds(1, cfg, () => 1),
    72,
  );
});

test('provider accepts but recording fails: retried after the lease with the SAME idempotency key', async () => {
  const keys: string[] = [];
  const ref: { h?: ReturnType<typeof harness> } = {};
  let breakDb = true;
  const accepting: NotificationProvider = {
    async send(m) {
      keys.push(m.idempotencyKey);
      if (breakDb) ref.h?.db.failNext(true); // the Worker fails after the provider accepted
      return { ok: true };
    },
  };
  const h = (ref.h = harness({}, accepting));
  await h.post(body());
  await h.settle();
  h.db.failNext(false);
  breakDb = false;
  assert.equal(outbox(h).status, 'processing', 'outcome unrecorded; lease still held');
  assert.ok(
    h.logs.some((l) => l.includes('notification_record_failed') && l.includes('"delivered":true')),
  );
  await h.scheduled(); // lease not yet expired: no second send
  assert.equal(keys.length, 1);
  h.clock.t += 121_000;
  await h.scheduled();
  assert.equal(outbox(h).status, 'sent');
  assert.equal(keys.length, 2, 'at-least-once: a second delivery attempt happens');
  assert.equal(
    keys[0],
    keys[1],
    'stable idempotency key lets a supporting provider drop the duplicate',
  );
});

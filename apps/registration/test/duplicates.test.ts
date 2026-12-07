import assert from 'node:assert/strict';
import { test } from 'node:test';
import { body, count, harness } from './helpers/fixtures.ts';

test('a repeat registration gets an identical response and changes nothing (D57)', async () => {
  const h = harness();
  const first = await h.post(body());
  const before = h.db.raw.prepare('SELECT * FROM registrations').get();
  const repeat = await h.post(
    body({
      email: '  alex.example@GMAIL.com ',
      fullName: 'Mallory Changed',
      businessName: 'Other Business',
      businessType: 'retailer',
      phone: '+44 7700900000',
      challenge: 'Overwrite attempt',
      marketingOptIn: true,
    }),
  );
  assert.equal(first.status, repeat.status);
  assert.deepEqual(await first.json(), await repeat.json());
  assert.deepEqual([...first.headers].sort(), [...repeat.headers].sort());
  assert.deepEqual(h.db.raw.prepare('SELECT * FROM registrations').get(), before);
  assert.equal(count(h.db, 'registrations'), 1);
  assert.equal(count(h.db, 'consent_events'), 1, 'no marketing consent added by a repeat');
  assert.equal(count(h.db, 'notification_outbox'), 1, 'no second notification');
  await h.settle();
  assert.equal(h.sent.length, 1);
});

test('a repeat cannot withdraw or change existing consent', async () => {
  const h = harness();
  await h.post(body({ marketingOptIn: true }));
  await h.post(body({ marketingOptIn: false }));
  const row = h.db.raw.prepare('SELECT marketing_consent FROM registrations').get() as {
    marketing_consent: number;
  };
  assert.equal(row.marketing_consent, 1);
  const kinds = h.db.raw
    .prepare('SELECT kind FROM consent_events')
    .all()
    .map((r) => (r as { kind: string }).kind);
  assert.deepEqual(kinds, ['privacy_acknowledged', 'marketing_opt_in']);
});

test('concurrent duplicate requests create exactly one registration', async () => {
  const h = harness();
  const responses = await Promise.all(
    Array.from({ length: 25 }, () => h.post(body({ email: 'race@example.com' }))),
  );
  assert.ok(responses.every((r) => r.status === 202));
  assert.equal(count(h.db, 'registrations'), 1);
  assert.equal(count(h.db, 'notification_outbox'), 1);
  assert.equal(count(h.db, 'consent_events'), 1);
});

test('the database constraint itself rejects a second row for the same normalised email', () => {
  const h = harness();
  const insert = h.db.raw.prepare(
    `INSERT INTO registrations (id, email_normalised, email, full_name, business_name, business_type,
      privacy_notice_version, marketing_consent, form_version, source_path, created_at, updated_at)
     VALUES (?, 'dup@example.com', 'dup@example.com', 'Sam Sample', 'Sample Co', 'trader', 'v', 0, 'f', '/', 't', 't')`,
  );
  insert.run('a');
  assert.throws(() => insert.run('b'), /UNIQUE/);
});

test('aliases and local-part case are not merged; domain case and IDN forms are', async () => {
  const h = harness();
  for (const email of [
    'sam@example.com',
    's.am@example.com', // dots: different address
    'sam+tag@example.com', // +tag: different address
    'SAM@example.com', // local-part case: not assumed equal (RFC 5321)
    'sam@EXAMPLE.com', // domain case: same address
    'user@b\u00fccher.example',
    'user@xn--bcher-kva.example', // same domain in ASCII (IDNA) form
  ])
    await h.post(body({ email }));
  assert.equal(count(h.db, 'registrations'), 5);
});

test('repeat submissions are not logged', async () => {
  const h = harness();
  await h.post(body());
  await h.settle();
  const before = h.logs.length;
  await h.post(body());
  assert.equal(h.logs.length, before);
});

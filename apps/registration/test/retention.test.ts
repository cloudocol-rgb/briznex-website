import assert from 'node:assert/strict';
import { test } from 'node:test';
import { deleteRegistrationByEmail, purgeExpired } from '../src/retention.ts';
import { body, count, harness } from './helpers/fixtures.ts';

test('erasure removes the registration, consent events and outbox row', async () => {
  const h = harness();
  await h.post(body({ email: 'erase.me@example.com', marketingOptIn: true }));
  await h.post(body({ email: 'keep.me@example.com' }));
  assert.equal(await deleteRegistrationByEmail(h.db, '  Erase.Me@Example.com '), true);
  assert.equal(count(h.db, 'registrations'), 1);
  assert.equal(count(h.db, 'consent_events'), 1);
  assert.equal(count(h.db, 'notification_outbox'), 1);
  assert.equal(await deleteRegistrationByEmail(h.db, 'erase.me@example.com'), false);
});

test('retention purge removes only expired registrations and old sent notifications (provisional periods)', async () => {
  const h = harness({ RETENTION_REGISTRATION_DAYS: '30', RETENTION_NOTIFICATION_DAYS: '7' });
  await h.post(body({ email: 'old@example.com' }));
  await h.settle(); // sent at day 0
  h.clock.t += 10 * 86_400_000;
  await h.post(body({ email: 'recent@example.com' }));
  await h.settle();
  // Day 10: only the old notification row is past 7 days.
  let purged = await purgeExpired(h.db, new Date(h.clock.t), {
    registrationDays: 30,
    notificationDays: 7,
  });
  assert.deepEqual(purged, { registrations: 0, notifications: 1 });
  h.clock.t += 25 * 86_400_000; // day 35
  await h.scheduled();
  assert.equal(count(h.db, 'registrations'), 1);
  const left = h.db.raw.prepare('SELECT email FROM registrations').get() as { email: string };
  assert.equal(left.email, 'recent@example.com');
  purged = await purgeExpired(h.db, new Date(h.clock.t), {
    registrationDays: 30,
    notificationDays: 7,
  });
  assert.equal(purged.registrations, 0);
});

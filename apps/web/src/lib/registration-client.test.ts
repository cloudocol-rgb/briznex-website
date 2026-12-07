import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mapResponse, submitRegistration, toPayload } from './registration-client.ts';

const values = {
  fullName: 'Alex Example',
  email: 'alex@example.com',
  businessName: 'Example Traders',
  businessType: 'Importer or exporter',
  phone: '',
  challenge: '',
  privacy: true,
  marketing: false,
};

test('payload uses API codes and keeps consent fields separate', () => {
  const p = toPayload(values, 'sim-pass:x', '/early-access/test-form');
  assert.equal(p.businessType, 'importer_exporter');
  assert.equal(p.privacyAcknowledged, true);
  assert.equal(p.marketingOptIn, false);
  assert.equal(p.website, '');
});

test('API responses map onto the approved form states and messages', () => {
  assert.deepEqual(mapResponse(202, { ok: true }), { kind: 'accepted' });
  const v = mapResponse(400, {
    error: 'validation_failed',
    fields: { email: 'invalid', privacyAcknowledged: 'required' },
  });
  assert.deepEqual(v, {
    kind: 'field_errors',
    errors: {
      email: 'Enter an email address in the correct format, like name@business.com.',
      privacy: "Confirm you've read the Privacy Notice to continue.",
    },
  });
  assert.match(
    (mapResponse(403, { error: 'verification_failed' }) as { message: string }).message,
    /from a person/,
  );
  assert.match((mapResponse(429, {}) as { message: string }).message, /Too many attempts/);
  assert.match(
    (mapResponse(403, { error: 'registration_closed' }) as { message: string }).message,
    /isn't open/,
  );
  assert.match((mapResponse(503, {}) as { message: string }).message, /wasn't saved/);
  assert.match(
    (
      mapResponse(400, { error: 'validation_failed', fields: { noticeVersion: 'outdated' } }) as {
        message: string;
      }
    ).message,
    /Reload/,
  );
});

test('a network error maps to the network state', async () => {
  const outcome = await submitRegistration(
    'http://localhost:8787/x',
    toPayload(values, 't', '/'),
    (() => Promise.reject(new TypeError('Failed to fetch'))) as unknown as typeof fetch,
  );
  assert.deepEqual(outcome, { kind: 'network' });
});

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { validateRegistration, type RegistrationValues } from './registration.ts';

const valid: RegistrationValues = {
  fullName: 'Test Person',
  email: 'test.person@example.com',
  businessName: 'Example Traders',
  businessType: 'Wholesaler',
  phone: '',
  challenge: '',
  privacy: true,
  marketing: false,
};

test('a complete registration passes without marketing consent', () => {
  assert.deepEqual(validateRegistration(valid), {});
});

test('personal email providers are accepted (D96)', () => {
  for (const email of ['someone@gmail.com', 'owner@yahoo.com', 'shop@outlook.com']) {
    assert.deepEqual(validateRegistration({ ...valid, email }), {});
  }
});

test('required fields and privacy acknowledgement are enforced', () => {
  const errors = validateRegistration({
    ...valid,
    fullName: '',
    email: '',
    businessName: '',
    businessType: '',
    privacy: false,
  });
  assert.deepEqual(Object.keys(errors).sort(), [
    'businessName',
    'businessType',
    'email',
    'fullName',
    'privacy',
  ]);
});

test('format errors give suggestions', () => {
  const errors = validateRegistration({
    ...valid,
    email: 'name@business',
    phone: '98',
    challenge: 'x'.repeat(501),
  });
  assert.match(errors.email ?? '', /like name@business\.com/);
  assert.match(errors.phone ?? '', /country code/);
  assert.match(errors.challenge ?? '', /500/);
});

test('unknown business types are rejected', () => {
  assert.ok(validateRegistration({ ...valid, businessType: 'Bank' }).businessType);
});

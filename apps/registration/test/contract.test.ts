import assert from 'node:assert/strict';
import { test } from 'node:test';
import { businessTypes, limits } from '../src/contract.ts';
import { isValidEmail, normaliseEmail } from '../src/email.ts';
import {
  businessTypeCodes,
  businessTypes as formBusinessTypes,
  CHALLENGE_MAX,
} from '../../web/src/lib/registration.ts';

test('the website form and the API agree on business types and limits', () => {
  assert.deepEqual(
    formBusinessTypes.map((label) => businessTypeCodes[label]),
    [...businessTypes],
  );
  assert.equal(CHALLENGE_MAX, limits.challengeMax);
});

test('email normalisation: trim, NFC and lower-case only', () => {
  assert.equal(normaliseEmail('  Alex.Example+Tag@Gmail.COM '), 'alex.example+tag@gmail.com');
  assert.equal(normaliseEmail('élise@example.com'), normaliseEmail('élise@example.com'));
  assert.ok(isValidEmail('name@business.com.np'));
  assert.ok(!isValidEmail('name@business'));
});

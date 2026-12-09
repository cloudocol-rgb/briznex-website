import assert from 'node:assert/strict';
import { test } from 'node:test';
import { faq, faqFor } from './faq.ts';

test('homepage shows the six approved questions', () => {
  assert.deepEqual(
    faqFor('home', { contactEmail: null }).map((i) => i.id),
    ['what', 'who', 'available', 'accountant', 'margins', 'registration-opens'],
  );
});

test('items needing unapproved details or legal review are withheld', () => {
  const ids = faqFor('early-access', { contactEmail: null }).map((i) => i.id);
  assert.ok(!ids.includes('delete'), 'needs an approved contact email');
  assert.ok(!ids.includes('data'), 'data-handling wording awaits legal review (CL-11)');
});

test('ids are unique', () => {
  assert.equal(new Set(faq.map((i) => i.id)).size, faq.length);
});

test('no answer claims compliance, approval, filing or general availability', () => {
  for (const item of faq.filter((i) => !i.negative)) {
    assert.doesNotMatch(item.answer, /\b(compliant|compliance|approved|audit-ready)\b/i, item.id);
    assert.doesNotMatch(item.answer, /\bis available\b/i, item.id);
  }
});

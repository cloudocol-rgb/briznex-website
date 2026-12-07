import assert from 'node:assert/strict';
import { test } from 'node:test';
import { faq, faqFor } from './faq.ts';

test('homepage shows the five approved questions', () => {
  assert.deepEqual(
    faqFor('home', { contactEmail: null }).map((i) => i.id),
    ['now', 'billing', 'free-product', 'launch', 'nepal'],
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

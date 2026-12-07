import assert from 'node:assert/strict';
import { test } from 'node:test';
import { footerGroups, mainNav } from './navigation.ts';
import { site } from './site.ts';

// Routes the current build exports. Update when WP-05/WP-06 add pages.
const exported = new Set(['/']);

const all = [
  ...mainNav,
  ...footerGroups.flatMap((g) => g.items),
  site.primaryCta,
  site.secondaryCta,
];

test('navigation only targets exported routes', () => {
  for (const item of all) {
    const route = item.href.split('#')[0] || '/';
    assert.ok(exported.has(route), `${item.label} → ${item.href}`);
  }
});

test('contact and legal links stay hidden until approved', () => {
  const labels = all.map((i) => i.label);
  assert.ok(!labels.includes('Contact'));
  assert.ok(!footerGroups.some((g) => g.title === 'Legal'));
});

test('registration remains closed (D77)', () => {
  assert.equal(site.registrationAvailability, 'closed');
});

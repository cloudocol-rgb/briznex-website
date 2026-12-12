import assert from 'node:assert/strict';
import { test } from 'node:test';
import { footerGroups, mainNav } from './navigation.ts';
import { registration, registrationStates } from './registration.ts';
import { publicRoutes } from './routes.ts';
import { site } from './site.ts';

const exported = new Set<string>(publicRoutes);
const all = [
  ...mainNav,
  ...footerGroups.flatMap((g) => g.items),
  site.secondaryCta,
  { label: registration.ctaLabel, href: registration.href },
];

test('navigation only targets exported public routes, or the approved sign-in page', () => {
  for (const item of all) {
    if (item.href === site.signIn.href) continue;
    const route = item.href.split('#')[0] || '/';
    assert.ok(exported.has(route), `${item.label} → ${item.href}`);
  }
});

test('header navigation lists Features, Solutions and About; footer adds Early access', () => {
  assert.deepEqual(
    mainNav.map((i) => i.href),
    ['/features', '/solutions', '/about'],
  );
  assert.ok(footerGroups.flatMap((g) => g.items).some((i) => i.href === registration.href));
});

test('sign-in goes to the live application over HTTPS and appears in the footer (D204)', () => {
  assert.equal(site.signIn.label, 'Sign in');
  assert.match(site.signIn.href, /^https:\/\/(www|app)\.briznex\.com\/signin$/);
  assert.ok(footerGroups.flatMap((g) => g.items).some((i) => i.href === site.signIn.href));
});

test('contact, legal and pricing links stay unpublished', () => {
  const hrefs = all.map((i) => i.href);
  for (const hidden of ['/contact', '/privacy', '/terms', '/pricing'])
    assert.ok(!hrefs.includes(hidden));
  assert.ok(!footerGroups.some((g) => g.title === 'Legal'));
});

test('registration is closed and every CTA uses the closed wording (D109)', () => {
  assert.equal(site.registrationAvailability, 'closed');
  assert.equal(registration.ctaLabel, 'Learn about early access');
  assert.equal(registration.status, 'Early-access registration opens later.');
  assert.equal(registration.href, '/early-access');
  assert.equal(registrationStates.open.ctaLabel, 'Get Early Access');
});

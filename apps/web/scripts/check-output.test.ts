import assert from 'node:assert/strict';
import { test } from 'node:test';
import { checkHtml, checkNoCredentials, checkProductionIsolation } from './check-output.ts';

const page = (body: string, robots = 'noindex, nofollow') =>
  `<html><head><meta name="robots" content="${robots}"/></head><body>${body}</body></html>`;

test('passes approved copy outside production', () => {
  assert.deepEqual(
    checkHtml('index.html', page('<h1>Clear control of your products and stock.</h1>'), 'staging'),
    [],
  );
});

test('flags unresolved placeholders', () => {
  const findings = checkHtml(
    'about.html',
    page('<p>[Approved company description: pending]</p>'),
    'staging',
  );
  assert.equal(findings[0]?.problem, 'unresolved placeholder');
});

test('flags unapproved claims but allows the approved FAQ negative statement', () => {
  assert.match(
    checkHtml('x.html', page('<p>Smart invoicing built in.</p>'), 'staging')[0]?.problem ?? '',
    /unapproved claim/,
  );
  const faq =
    '<p>Does Briznex include billing, invoicing or accounting?</p><p>Not in what we&#x27;re building first. We&#x27;ll share information about other areas only once it&#x27;s confirmed.</p>';
  assert.deepEqual(checkHtml('x.html', page(faq), 'staging'), []);
});

test('enforces indexing rules per environment', () => {
  assert.equal(
    checkHtml('index.html', page('ok', 'index, follow'), 'staging')[0]?.problem,
    'missing noindex outside production',
  );
  assert.equal(
    checkHtml('index.html', page('ok'), 'production')[0]?.problem,
    'noindex in a production page',
  );
  assert.deepEqual(checkHtml('404.html', page('ok'), 'production'), []);
});

test('production isolation rejects forms and test-only markers', () => {
  assert.equal(
    checkProductionIsolation('early-access.html', '<form data-x></form>')[0]?.problem,
    'form element in production output',
  );
  assert.ok(
    checkProductionIsolation('_next/static/chunks/a.js', 'x("data-registration-form","test-only")')
      .length > 0,
  );
  assert.deepEqual(
    checkProductionIsolation('index.html', '<main><h1>Clear control</h1></main>'),
    [],
  );
});

test('allows the approved "not included" statement on the features page', () => {
  const html =
    '<p>Billing, invoicing and accounting aren&#x27;t part of what we&#x27;re building first. We don&#x27;t make claims about these, or about regulatory compliance, until they&#x27;re confirmed.</p>';
  assert.deepEqual(checkHtml('features.html', page(html), 'staging'), []);
});

test('staging credential names are refused in every export', () => {
  assert.deepEqual(checkNoCredentials('x.js', 'const a = 1;'), []);
  for (const content of ['env.STAGING_AUTH_PASSWORD', 'STAGING_AUTH_USERNAME=', 'STAGING_AUTH_X'])
    assert.equal(checkNoCredentials('x.js', content).length, 1, content);
});

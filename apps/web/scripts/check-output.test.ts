import assert from 'node:assert/strict';
import { test } from 'node:test';
import { featuresPage } from '../src/content/features.ts';
import { checkHtml, checkNoCredentials, checkProductionIsolation } from './check-output.ts';

const page = (body: string, robots = 'noindex, nofollow') =>
  `<html><head><meta name="robots" content="${robots}"/></head><body>${body}</body></html>`;

test('passes approved copy outside production', () => {
  assert.deepEqual(
    checkHtml('index.html', page('<h1>Manage your trade operations in one place.</h1>'), 'staging'),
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

test('flags unapproved claims and allows proforma invoices', () => {
  for (const text of [
    'Smart invoicing built in.',
    'Full accounting for your business.',
    'Stay tax compliant.',
    'Audit-ready reports.',
    'Automatic bank matching.',
    'Protected by two-factor sign-in.',
    'Exact to the paisa.',
    'An ERP for traders.',
  ])
    assert.match(
      checkHtml('x.html', page(`<p>${text}</p>`), 'staging')[0]?.problem ?? '',
      /unapproved claim/,
      text,
    );
  assert.deepEqual(
    checkHtml(
      'x.html',
      page('<p>Create proforma invoices and match bank statements.</p>'),
      'staging',
    ),
    [],
  );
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

test('allows the approved "what we don\'t claim" statements', () => {
  for (const sentence of featuresPage.notClaimed)
    assert.deepEqual(
      checkHtml('features.html', page(`<p>${sentence}</p>`), 'staging'),
      [],
      sentence,
    );
});

test('staging credential names are refused in every export', () => {
  assert.deepEqual(checkNoCredentials('x.js', 'const a = 1;'), []);
  for (const content of ['env.STAGING_AUTH_PASSWORD', 'STAGING_AUTH_USERNAME=', 'STAGING_AUTH_X'])
    assert.equal(checkNoCredentials('x.js', content).length, 1, content);
});

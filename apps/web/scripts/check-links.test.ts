import assert from 'node:assert/strict';
import { test } from 'node:test';
import { brokenLinks, parsePage, routeOf } from './check-links.ts';

test('maps exported files to routes', () => {
  assert.equal(routeOf('index.html'), '/');
  assert.equal(routeOf('design-system.html'), '/design-system');
  assert.equal(routeOf('features/index.html'), '/features');
});

test('accepts links to existing pages and fragments', () => {
  const home = parsePage(
    '/',
    '<section id="product"></section><a href="/#product">x</a><a href="#product">y</a>',
  );
  assert.deepEqual(brokenLinks([home]), []);
});

test('reports missing pages, missing fragments and external links', () => {
  const home = parsePage(
    '/',
    '<a href="/features">a</a><a href="/#nope">b</a><a href="https://example.com">c</a>',
  );
  const problems = brokenLinks([home]);
  assert.equal(problems.length, 3);
});

test('approved external links pass; unapproved ones still fail', () => {
  const home = parsePage(
    '/',
    '<a href="https://www.briznex.com/signin">a</a><a href="https://example.com">b</a>',
  );
  assert.deepEqual(brokenLinks([home], new Set(['https://www.briznex.com/signin'])), [
    '/: external link https://example.com needs review',
  ]);
});

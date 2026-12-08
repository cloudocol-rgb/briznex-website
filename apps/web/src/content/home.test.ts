import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isPublishable } from './claims.ts';
import { aboutPage } from './about.ts';
import { closedPanel, earlyAccessPage } from './early-access.ts';
import { featuresPage } from './features.ts';
import { about, capabilities, foundation, hero, homeBlocks, showcase, statement } from './home.ts';
import { sampleProducts, stockStatus } from './sample-data.ts';
import { solutionsPage } from './solutions.ts';

test('every homepage block relies only on publishable claims', () => {
  for (const block of homeBlocks) assert.ok(isPublishable(block.claims));
});

test('approved V3 hero copy is used verbatim', () => {
  assert.equal(hero.title, 'Clear control of your products and stock.');
  assert.equal(
    hero.lede,
    'Briznex is being built to help traders, wholesalers and distributors organise product information, manage inventory and understand stock levels from one connected workspace.',
  );
  assert.equal(hero.status, 'Currently in development');
});

test('the statement reads as the approved sentence', () => {
  assert.equal(
    statement.parts.map((p) => p.text).join(''),
    'Knowing what you sell and what you have in stock should not require searching through multiple records. We’re building Briznex to bring these essentials together.',
  );
});

test('both capabilities keep their in-development status', () => {
  assert.equal(capabilities.status, 'In development');
  assert.deepEqual(
    capabilities.items.map((i) => i.title),
    ['Product catalogue', 'Stock visibility'],
  );
});

test('product previews are disclosed as illustrative with sample data', () => {
  assert.match(showcase.lede, /illustrative preview/i);
  assert.match(showcase.lede, /sample data/);
  assert.match(capabilities.intro, /sample data/);
  for (const item of capabilities.items) assert.match(item.figure, /sample data/);
  assert.match(foundation.label, /sample data/);
});

test('sample data follows the stated status rule and covers every status', () => {
  const statuses = new Set(sampleProducts.map((p) => stockStatus(p.onHand)));
  assert.deepEqual([...statuses].sort(), ['low', 'ok', 'out']);
  assert.equal(stockStatus(0), 'out');
  assert.equal(stockStatus(39), 'low');
  assert.equal(stockStatus(40), 'ok');
});

test('registration stays closed in the shared panel', () => {
  assert.match(closedPanel.title, /isn't open yet/);
  assert.match(closedPanel.body, /opens later/);
  assert.match(closedPanel.body, /doesn't collect any personal details/);
});

test('about content contains no placeholder or unapproved company details', () => {
  for (const text of [about.title, ...about.body, ...about.facts.map((f) => f.value)])
    assert.doesNotMatch(text, /pending|\[|TODO/i);
});

test('every page relies only on publishable claims', () => {
  for (const block of [earlyAccessPage, featuresPage, solutionsPage, aboutPage])
    assert.ok(isPublishable(block.claims));
});

test('features copy uses intent wording and states the product is not available', () => {
  assert.match(featuresPage.intro, /not yet available/);
  for (const item of featuresPage.modules) assert.match(item.intent, /^We're building Briznex to/);
});

test('each solutions segment has distinct content', () => {
  const fields = ['situation', 'products', 'stock', 'start', 'learn'] as const;
  for (const field of fields) {
    const values = solutionsPage.segments.map((s) => s[field]);
    assert.equal(new Set(values).size, values.length, `${field} differs per segment`);
  }
});

test('about page publishes no unresolved company details', () => {
  const text = JSON.stringify(aboutPage);
  assert.doesNotMatch(text, /pending|\[Approved|registered office|street|our team|legal name/i);
});

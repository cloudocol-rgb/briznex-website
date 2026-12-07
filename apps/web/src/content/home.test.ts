import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isPublishable } from './claims.ts';
import { aboutPage } from './about.ts';
import { earlyAccessPage } from './early-access.ts';
import { featuresPage } from './features.ts';
import { about, earlyAccess, hero, homeBlocks, productDirection } from './home.ts';
import { solutionsPage } from './solutions.ts';

test('every homepage block relies only on publishable claims', () => {
  for (const block of homeBlocks) assert.ok(isPublishable(block.claims));
});

test('approved hero copy (D91) is used verbatim', () => {
  assert.equal(hero.title, 'Clear control of your products and stock.');
  assert.equal(
    hero.lede,
    'Briznex is business management software being built to help traders, wholesalers and distributors manage products, organise inventory and understand stock levels in one place.',
  );
});

test('stock-level bars are disclosed as illustrative and carry no quantities (D93)', () => {
  assert.match(productDirection.concept.levelsNote, /illustrative only, not stock data/);
  assert.match(productDirection.concept.label, /illustrative bars that represent no real data/);
  const text = JSON.stringify(productDirection.concept.levels.map((l) => [l.product, l.category]));
  assert.doesNotMatch(
    text.replace(/\d+\s?(kg|g|L)\b/g, ''),
    /\d/,
    'only pack sizes in product names, no quantities',
  );
});

test('the early-access section states that registration is closed', () => {
  assert.match(earlyAccess.closed.title, /isn't open yet/);
  assert.match(earlyAccess.closed.body, /opens later/);
  assert.match(earlyAccess.closed.body, /doesn't collect any personal details/);
});

test('about section contains no placeholder text', () => {
  for (const text of [about.title, about.attribution, about.body])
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

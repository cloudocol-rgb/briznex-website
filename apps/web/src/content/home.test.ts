import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isPublishable } from './claims.ts';
import { aboutPage } from './about.ts';
import { closedPanel, earlyAccessPage } from './early-access.ts';
import { featuresPage } from './features.ts';
import {
  about,
  control,
  hero,
  homeBlocks,
  pillars,
  showcase,
  statement,
  workflow,
} from './home.ts';
import {
  dealAdvance,
  dealBalance,
  dealSubtotal,
  dealTotal,
  dealVat,
  npr,
  purchaseVat,
  sampleStatement,
  sampleVat,
} from './sample-data.ts';
import { solutionsPage } from './solutions.ts';

test('every homepage block relies only on publishable claims', () => {
  for (const block of homeBlocks) assert.ok(isPublishable(block.claims));
});

test('approved hero copy is used verbatim', () => {
  assert.equal(hero.title, 'Manage your trade operations in one place.');
  assert.equal(
    hero.lede,
    'Briznex helps importers, exporters and B2B trading businesses manage proforma invoices, track deliveries, monitor payments and organise financial records from one connected workspace.',
  );
});

test('the four approved pillars, in order, with their approved scope', () => {
  assert.deepEqual(
    pillars.items.map((p) => p.title),
    [
      'Trade operations',
      'Payments and financial operations',
      'VAT and tax records',
      'Business control and confidentiality',
    ],
  );
  const scope = pillars.items.flatMap((p) => p.scope).join(' | ');
  for (const item of [
    'Proforma invoices',
    'Post-dated cheques',
    'Bank statement matching',
    'VAT registers',
    "Owner's Vault",
  ])
    assert.match(scope, new RegExp(item));
});

test('showcase has the four approved tabs', () => {
  assert.deepEqual(
    showcase.tabs.map((t) => t.label),
    ['Trade operations', 'Payments and cheques', 'Bank matching', 'VAT records'],
  );
});

test('sample data is internally consistent', () => {
  assert.equal(dealTotal, dealSubtotal + dealVat);
  assert.equal(dealAdvance + dealBalance, dealTotal);
  assert.equal(sampleVat.net, dealVat - purchaseVat);
  assert.equal(sampleStatement.lines[0]!.amount, dealAdvance);
  assert.equal(npr(1322100), '13,22,100');
  assert.equal(npr(58500), '58,500');
  // Figures quoted in copy match the data they describe.
  for (const text of [hero.figure, workflow.label])
    assert.match(text, new RegExp(npr(dealAdvance)));
  assert.match(hero.figure, new RegExp(npr(dealTotal)));
});

test('previews are labelled as sample data', () => {
  assert.match(hero.figure, /sample data/);
  assert.match(showcase.lede, /sample deal/);
  assert.match(control.label, /Illustrative/);
});

test('copy uses no development-stage wording (D193)', () => {
  const text = JSON.stringify([
    hero,
    pillars,
    showcase,
    workflow,
    control,
    about,
    statement,
    featuresPage,
    solutionsPage,
    aboutPage,
    earlyAccessPage,
  ]);
  assert.doesNotMatch(
    text,
    /in development|being built|being developed|we.re building|not yet available|early versions|beta|roadmap|will be offered|intend/i,
  );
});

test('no copy claims compliance, approval, filing, ERP or security guarantees', () => {
  const text = JSON.stringify([hero, pillars, showcase, workflow, control, about, statement]);
  assert.doesNotMatch(
    text,
    /\b(compliant|compliance|IRD|audit-ready|ERP|two-factor|2FA|append-only|paisa|automatic)\b/i,
  );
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

test('features copy describes what Briznex does, in the present tense', () => {
  for (const item of featuresPage.modules) assert.match(item.intent, /^Briznex /);
});

test('each solutions segment has distinct content', () => {
  const fields = ['situation', 'deals', 'money', 'records', 'learn'] as const;
  for (const field of fields) {
    const values = solutionsPage.segments.map((s) => s[field]);
    assert.equal(new Set(values).size, values.length, `${field} differs per segment`);
  }
});

test('about page publishes no unresolved company details', () => {
  const text = JSON.stringify(aboutPage);
  assert.doesNotMatch(text, /pending|\[Approved|registered office|street|our team|legal name/i);
});

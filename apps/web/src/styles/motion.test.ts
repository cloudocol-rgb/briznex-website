import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

// Motion system guards (WP-08B, D194): every animation is opt-in behind
// prefers-reduced-motion: no-preference, nothing loops, and durations stay within the approved
// token ranges.
const strip = (css: string) => css.replace(/\/\*[\s\S]*?\*\//g, '');
const marketing = strip(readFileSync(new URL('./marketing.css', import.meta.url), 'utf8'));
const tokens = strip(readFileSync(new URL('./tokens.css', import.meta.url), 'utf8'));

/** Character ranges covered by `@media (prefers-reduced-motion: no-preference) { ... }` blocks. */
function noPreferenceRanges(css: string): Array<[number, number]> {
  const ranges: Array<[number, number]> = [];
  const re = /@media\s*\(prefers-reduced-motion:\s*no-preference\)\s*\{/g;
  for (let m = re.exec(css); m; m = re.exec(css)) {
    let depth = 1;
    let i = m.index + m[0].length;
    while (depth > 0 && i < css.length) {
      if (css[i] === '{') depth++;
      else if (css[i] === '}') depth--;
      i++;
    }
    ranges.push([m.index, i]);
  }
  return ranges;
}

test('every animation declaration is inside a no-preference reduced-motion block', () => {
  const ranges = noPreferenceRanges(marketing);
  assert.ok(ranges.length > 0, 'motion block exists');
  for (const m of marketing.matchAll(/(^|[;{\s])animation(-name)?\s*:/g)) {
    const at = m.index;
    assert.ok(
      ranges.some(([a, b]) => at > a && at < b),
      `animation declared outside the reduced-motion guard near: ${marketing.slice(at, at + 60)}`,
    );
  }
});

test('no animation loops or alternates forever', () => {
  assert.doesNotMatch(marketing, /\binfinite\b/);
  assert.doesNotMatch(marketing, /animation-iteration-count/);
});

test('motion tokens exist and stay within the approved ranges', () => {
  const ms = (name: string) => {
    const m = tokens.match(new RegExp(`--${name}:\\s*(\\d+)ms`));
    assert.ok(m, `--${name} is defined`);
    return Number(m[1]);
  };
  const within = (name: string, lo: number, hi: number) => {
    const v = ms(name);
    assert.ok(v >= lo && v <= hi, `--${name} ${v}ms within ${lo}–${hi}ms`);
  };
  within('motion-instant', 100, 150);
  within('motion-hover', 150, 200);
  within('motion-component', 200, 300);
  within('motion-showcase', 240, 320);
  within('motion-reveal', 400, 600);
  within('motion-connector', 600, 900);
  assert.match(tokens, /--ease-out:\s*cubic-bezier\(/);
  assert.match(tokens, /--ease-in-out:\s*cubic-bezier\(/);
});

test('the hero sequence finishes within 2.4 seconds', () => {
  const css = marketing;
  const reveal = 520; // --motion-reveal
  // Latest hero delay is set inline (ProductPreview `at(...)`); the CSS-side delays must stay early.
  const delays = [...css.matchAll(/\.mk-seq[^{]*\{[^}]*animation-delay:\s*(\d+)ms/g)].map((m) =>
    Number(m[1]),
  );
  for (const d of delays) assert.ok(d + reveal <= 2400, `hero CSS delay ${d}ms ends by 2.4 s`);
  const preview = readFileSync(
    new URL('../components/marketing/ProductPreview.tsx', import.meta.url),
    'utf8',
  );
  const inline = [...preview.matchAll(/at\((\d+)(?:\s*\+\s*i\s*\*\s*(\d+))?\)/g)].map(
    (m) => Number(m[1]) + 2 * Number(m[2] ?? 0),
  );
  for (const d of inline) assert.ok(d + 700 <= 2500, `hero inline delay ${d}ms ends by ~2.4 s`);
});

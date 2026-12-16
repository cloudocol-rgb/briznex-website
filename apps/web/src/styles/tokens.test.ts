import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

// Reads tokens.css (the single source of truth), resolves var() references and checks the
// measured contrast of every meaningful pairing (docs/06-design-system.md, D69–D81).
const css = readFileSync(new URL('./tokens.css', import.meta.url), 'utf8').replace(
  /\/\*[\s\S]*?\*\//g,
  '',
);
const darkBlock = css.match(/:root\[data-theme='dark'\]\s*\{([^}]+)\}/);
assert.ok(darkBlock);

function declarations(source: string) {
  return new Map([...source.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)].map((m) => [
    m[1]!, m[2]!.replace(/\s+/g, '').trim(),
  ]));
}

const light = declarations(css.replace(darkBlock[0], ''));
const dark = new Map([...light, ...declarations(darkBlock[1]!)]);

function resolve(name: string, tokens = light, depth = 0): string {
  const value = tokens.get(name);
  assert.ok(value, `token ${name} is defined`);
  const ref = value.match(/^var\((--[\w-]+)\)$/);
  if (ref) {
    assert.ok(depth < 5, `token ${name} resolves`);
    return resolve(ref[1]!, tokens, depth + 1);
  }
  return value.toLowerCase();
}

function luminance(hex: string): number {
  const v = hex.replace('#', '');
  const [r, g, b] = [0, 2, 4]
    .map((i) => parseInt(v.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
}

export function contrast(a: string, b: string): number {
  const [x, y] = [luminance(a), luminance(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

const pairs: Array<[fg: string, bg: string, min: number, why: string]> = [
  ['--color-fg', '--color-surface', 4.5, 'primary text'],
  ['--color-fg', '--color-canvas', 4.5, 'primary text on canvas'],
  ['--color-fg-secondary', '--color-canvas', 4.5, 'secondary text on canvas'],
  ['--color-fg-muted', '--color-canvas', 4.5, 'muted text on canvas'],
  ['--color-fg-inverse', '--color-surface-dark', 4.5, 'text on dark'],
  ['--color-fg-inverse-muted', '--color-surface-dark', 4.5, 'body on dark'],
  ['--color-fg-brand', '--color-surface', 4.5, 'brand on white'],
  ['--color-fg-brand-inverse', '--color-surface-dark', 4.5, 'brand on dark'],
  ['--color-fg-link', '--color-canvas', 4.5, 'links'],
  ['--color-action-fg', '--color-action', 4.5, 'primary button label'],
  ['--color-action-fg', '--color-action-hover', 4.5, 'primary button hover'],
  ['--color-action-fg', '--color-action-active', 4.5, 'primary button active'],
  ['--color-line-input', '--color-surface', 3, 'input border on white'],
  ['--color-line-input', '--color-canvas', 3, 'input border on canvas'],
  ['--color-focus', '--color-surface', 3, 'focus ring'],
  ['--color-focus', '--color-canvas', 3, 'focus ring on canvas'],
  ['--color-focus-inverse', '--color-surface-dark', 3, 'focus ring on dark'],
  ['--color-success', '--color-success-surface', 4.5, 'success message'],
  ['--color-warning', '--color-warning-surface', 4.5, 'warning message'],
  ['--color-error', '--color-surface', 4.5, 'error text'],
  ['--color-error-strong', '--color-error-surface', 4.5, 'error summary'],
];

for (const [theme, tokens] of [['light', light], ['dark', dark]] as const) {
  for (const [fg, bg, min, why] of pairs) {
    test(`${theme}: ${why}: ${fg} on ${bg} ≥ ${min}:1`, () => {
      const ratio = contrast(resolve(fg, tokens), resolve(bg, tokens));
      assert.ok(ratio >= min, `${ratio.toFixed(2)}:1 is below ${min}:1`);
    });
  }
}

test('Indigo 600 is the fixed brand value and fails on the dark surface (documented rule)', () => {
  assert.equal(resolve('--color-indigo-600'), '#4650b3');
  assert.ok(contrast(resolve('--color-indigo-600'), resolve('--color-surface-dark')) < 3);
});

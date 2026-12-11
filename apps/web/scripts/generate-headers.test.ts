import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { test } from 'node:test';
import { buildHeaders, inlineHashes } from './generate-headers.ts';

const h = (t: string) => `'sha256-${createHash('sha256').update(t).digest('base64')}'`;

test('inline scripts and style attributes are hashed; external scripts are not', () => {
  const html =
    '<script src="/a.js"></script><script>self.x=1</script><script id="_R_">y()</script><div style="width:74%"></div>';
  assert.deepEqual(inlineHashes(html), {
    scripts: [h('self.x=1'), h('y()')],
    styles: [h('width:74%')],
  });
});

test('production headers: strict CSP, no noindex; other environments add noindex', () => {
  const prod = buildHeaders(['<script>a()</script><i style="width:1%"></i>'], 'production');
  assert.match(prod, /script-src 'self' 'sha256-/);
  assert.match(prod, /style-src 'self' 'unsafe-hashes' 'sha256-/);
  assert.match(prod, /frame-ancestors 'none'/);
  assert.doesNotMatch(prod, /'unsafe-inline'|'unsafe-eval'|X-Robots-Tag/);
  assert.match(prod, /\/_next\/static\/\*\n {2}Cache-Control: public, max-age=31536000, immutable/);
  assert.doesNotMatch(prod, /challenges\.cloudflare\.com/);
  assert.match(prod, /frame-src 'none'/);
  assert.match(prod, /\n {2}Strict-Transport-Security: max-age=63072000\n/);
  assert.doesNotMatch(prod, /includeSubDomains|preload/);
  const dev = buildHeaders([], 'development');
  assert.match(dev, /script-src 'self' https:\/\/challenges\.cloudflare\.com/);
  assert.match(dev, /frame-src https:\/\/challenges\.cloudflare\.com/);
  const staging = buildHeaders([], 'staging', 'c'.repeat(40));
  assert.match(staging, /X-Robots-Tag: noindex, nofollow/);
  assert.doesNotMatch(
    staging,
    /challenges\.cloudflare\.com/,
    'public staging never loads Turnstile',
  );
  assert.match(staging, /frame-src 'none'/);
  assert.doesNotMatch(staging, /Strict-Transport-Security/, 'HSTS is production only');
  assert.match(staging, new RegExp(`X-Staging-Build: ${'c'.repeat(40)}`));
  assert.doesNotMatch(buildHeaders([], 'staging', 'not-a-sha'), /X-Staging-Build/);
  assert.doesNotMatch(buildHeaders([], 'production', 'c'.repeat(40)), /X-Staging-Build/);
  assert.doesNotMatch(staging, /'unsafe-inline'|'unsafe-eval'/);
});

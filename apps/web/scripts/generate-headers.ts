/**
 * Writes out/_headers for Workers Static Assets (ADR-009, WP-08A security review).
 * The Content Security Policy is computed from the export itself: every inline <script> and
 * every inline style attribute gets a SHA-256 hash, so neither 'unsafe-inline' nor
 * 'unsafe-eval' is needed. Run after `next build` (part of `pnpm build`).
 * Future Turnstile: the page that renders the widget will need https://challenges.cloudflare.com
 * in script-src and frame-src (docs/18 §11). Non-production builds (staging, where the test form
 * renders the real widget) already allow it; production has no form and no third parties.
 */
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const outDir = fileURLToPath(new URL('../out', import.meta.url));
const sha = (text: string) =>
  `'sha256-${createHash('sha256').update(text, 'utf8').digest('base64')}'`;

function htmlFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? htmlFiles(path) : name.endsWith('.html') ? [path] : [];
  });
}

export function inlineHashes(html: string): { scripts: string[]; styles: string[] } {
  const scripts = [...html.matchAll(/<script(?![^>]*\ssrc=)[^>]*>([\s\S]*?)<\/script>/g)].map((m) =>
    sha(m[1] ?? ''),
  );
  const styles = [...html.matchAll(/\sstyle="([^"]*)"/g)].map((m) =>
    sha((m[1] ?? '').replace(/&quot;/g, '"').replace(/&amp;/g, '&')),
  );
  return { scripts, styles };
}

export const TURNSTILE_ORIGIN = 'https://challenges.cloudflare.com';

/** Environments whose builds contain the internal registration test form (next.config.ts). */
export const INTERNAL_ENVS = ['development', 'preview'];

export function buildHeaders(htmls: string[], siteEnv: string, build?: string): string {
  // Turnstile (script + iframe) is allowed only in internal builds that contain the test form.
  // The public staging preview and production have no form and never load Turnstile (D178).
  const turnstile = INTERNAL_ENVS.includes(siteEnv) ? ` ${TURNSTILE_ORIGIN}` : '';
  // Public staging only: the deployed source commit, so hosted checks can wait for this build.
  const marker =
    siteEnv === 'staging' && build && /^[0-9a-f]{40}$/.test(build)
      ? [`  X-Staging-Build: ${build}`]
      : [];
  const scripts = new Set<string>();
  const styles = new Set<string>();
  for (const html of htmls) {
    const found = inlineHashes(html);
    found.scripts.forEach((h) => scripts.add(h));
    found.styles.forEach((h) => styles.add(h));
  }
  const csp = [
    "default-src 'self'",
    `script-src 'self'${turnstile} ${[...scripts].sort().join(' ')}`.trim(),
    `style-src 'self'${styles.size ? ` 'unsafe-hashes' ${[...styles].sort().join(' ')}` : ''}`,
    "img-src 'self' data:",
    "font-src 'self'",
    "connect-src 'self'",
    "manifest-src 'self'",
    turnstile ? `frame-src${turnstile}` : "frame-src 'none'",
    "worker-src 'none'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join('; ');
  const lines = [
    '/*',
    `  Content-Security-Policy: ${csp}`,
    '  X-Content-Type-Options: nosniff',
    '  Referrer-Policy: strict-origin-when-cross-origin',
    '  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()',
    '  X-Frame-Options: DENY',
    '  Cross-Origin-Opener-Policy: same-origin',
    // Production only (docs/26): matches the HSTS policy browsers already hold for briznex.com
    // from the current Vercel deployment (2 years, no includeSubDomains, no preload), so the
    // move to Cloudflare neither weakens nor widens it. workers.dev is HSTS-preloaded already.
    ...(siteEnv === 'production'
      ? ['  Strict-Transport-Security: max-age=63072000']
      : ['  X-Robots-Tag: noindex, nofollow']),
    ...marker,
    '/_next/static/*',
    '  Cache-Control: public, max-age=31536000, immutable',
    '',
  ];
  return lines.join('\n');
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const htmls = htmlFiles(outDir).map((f) => readFileSync(f, 'utf8'));
  const siteEnv = process.env.NEXT_PUBLIC_SITE_ENV ?? 'development';
  writeFileSync(join(outDir, '_headers'), buildHeaders(htmls, siteEnv, process.env.STAGING_BUILD));
  console.log(
    `generate-headers: out/_headers written for ${htmls.length} HTML files (${siteEnv}).`,
  );
}

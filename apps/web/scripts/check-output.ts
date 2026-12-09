/**
 * Post-build guard (docs/04-content-strategy.md 4.23, docs/02 section 2.1).
 * Fails the build when the static output contains unresolved placeholders, unapproved
 * claims, or the wrong indexing directive for the environment.
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { previewRoutes } from '../src/config/routes.ts';
import { site } from '../src/config/site.ts';
import { faq } from '../src/content/faq.ts';
import { featuresPage } from '../src/content/features.ts';

export const PLACEHOLDER = /\[[^\]]*pending[^\]]*\]|data-placeholder/i;
/**
 * Claim terms that may not appear in public copy (claims register CL-X, CL-17). "Invoice" is
 * allowed only as "proforma invoice" (pillar 1, D184); bank "matching" is allowed but never
 * "automatic". Security and precision terms stay blocked until engineering evidence (D186).
 */
export const FORBIDDEN =
  /\b(billing|(?<!proforma\s)invoic\w*|accounting|ERP|IRD[- ]approved|CBMS|audit[- ]ready|compliance|compliant|AI[- ]powered|integrations?|automat\w*|auto[- ]?match\w*|testimonials?|real[- ]time|trusted by|two[- ]factor|2FA|append[- ]only|paisa)\b/i;

/** Approved sentences that mention a forbidden topic only to say it is not claimed. */
const ALLOWED_SENTENCES = [
  ...faq.filter((item) => item.negative).flatMap((item) => [item.question, item.answer]),
  ...featuresPage.notClaimed,
];

/** Markers that must never reach a production export (test-only registration UI, D111). */
export const TEST_ONLY_MARKERS = [
  'data-registration-form',
  'Simulated outcome',
  'Registration form test',
  '/api/v1/early-access',
  'sim-pass:',
];

/**
 * Credential names must never reach any export, in any environment (D172 safeguard, kept after
 * D178 removed staging authentication).
 */
export const CREDENTIAL_MARKERS = [
  'STAGING_AUTH_USERNAME',
  'STAGING_AUTH_PASSWORD',
  'STAGING_AUTH_',
];

export function checkNoCredentials(file: string, content: string): Finding[] {
  return CREDENTIAL_MARKERS.some((marker) => content.includes(marker))
    ? [{ file, problem: 'staging credential name in exported output' }]
    : [];
}

export function checkProductionIsolation(file: string, content: string): Finding[] {
  const findings: Finding[] = [];
  if (file.endsWith('.html') && /<form[\s>]/i.test(content))
    findings.push({ file, problem: 'form element in production output' });
  for (const marker of TEST_ONLY_MARKERS) {
    if (content.includes(marker))
      findings.push({ file, problem: `test-only marker "${marker}" in production output` });
  }
  return findings;
}

export function visibleText(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&#x27;|&#39;|&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ');
}

export interface Finding {
  file: string;
  problem: string;
}

export function checkHtml(file: string, html: string, siteEnv: string): Finding[] {
  const findings: Finding[] = [];
  if (PLACEHOLDER.test(html)) findings.push({ file, problem: 'unresolved placeholder' });

  let text = visibleText(html);
  for (const sentence of ALLOWED_SENTENCES) text = text.split(sentence).join(' ');
  const forbidden = text.match(FORBIDDEN);
  if (forbidden) findings.push({ file, problem: `unapproved claim term "${forbidden[0]}"` });

  const noindex = /<meta[^>]+name="robots"[^>]+content="[^"]*noindex/i.test(html);
  const isErrorPage = /(^|\/)(404|_not-found)(\.html|\/index\.html)$/.test(file);
  if (siteEnv === 'production' && noindex && !isErrorPage)
    findings.push({ file, problem: 'noindex in a production page' });
  if (siteEnv !== 'production' && !noindex)
    findings.push({ file, problem: 'missing noindex outside production' });
  return findings;
}

function filesWith(dir: string, extensions: string[]): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return filesWith(path, extensions);
    return extensions.some((ext) => name.endsWith(ext)) ? [path] : [];
  });
}

/** Builds that are published to a public URL (D178). */
export const PUBLIC_ENVS = ['staging', 'production'];

const isPreview = (rel: string) => previewRoutes.some((route) => rel.startsWith(route.slice(1)));

function main() {
  const outDir = fileURLToPath(new URL('../out', import.meta.url));
  const siteEnv = process.env.NEXT_PUBLIC_SITE_ENV ?? 'development';
  // Public builds (the public staging preview and production, D178) must contain no internal
  // route, registration form, registration API or Turnstile; registration stays closed.
  const isPublic = PUBLIC_ENVS.includes(siteEnv);
  const files = filesWith(outDir, ['.html']);
  const findings = files.flatMap((file) => {
    const rel = relative(outDir, file);
    // Internal preview routes are skipped here; in public builds they must not exist at all.
    if (isPreview(rel))
      return isPublic ? [{ file: rel, problem: `internal route in ${siteEnv} output` }] : [];
    return checkHtml(rel, readFileSync(file, 'utf8'), siteEnv);
  });
  for (const file of filesWith(outDir, ['.html', '.js', '.txt', '.json', '.css', '_headers'])) {
    findings.push(...checkNoCredentials(relative(outDir, file), readFileSync(file, 'utf8')));
  }
  if (isPublic) {
    // A registration endpoint must never be compiled into a public build (WP-07A, D178).
    if (process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY)
      findings.push({
        file: 'environment',
        problem: `NEXT_PUBLIC_TURNSTILE_SITE_KEY is set in a ${siteEnv} build`,
      });
    if (process.env.NEXT_PUBLIC_REGISTRATION_API_URL)
      findings.push({
        file: 'environment',
        problem: `NEXT_PUBLIC_REGISTRATION_API_URL is set in a ${siteEnv} build`,
      });
    // Registration may only open once WP-07 (backend, consent, privacy review) is verified (D77, D109).
    if (site.registrationAvailability !== 'closed')
      findings.push({
        file: 'config/site.ts',
        problem: `registration is open in a ${siteEnv} build`,
      });
    // Every exported document and script is scanned for the test-only registration UI.
    for (const file of filesWith(outDir, ['.html', '.js', '.txt'])) {
      findings.push(
        ...checkProductionIsolation(relative(outDir, file), readFileSync(file, 'utf8')),
      );
    }
  }
  if (findings.length) {
    for (const f of findings) console.error(`check-output: ${f.file}: ${f.problem}`);
    process.exit(1);
  }
  console.log(`check-output: ${files.length} HTML files passed (${siteEnv}).`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();

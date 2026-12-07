/**
 * Post-build guard (docs/04-content-strategy.md 4.23, docs/02 section 2.1).
 * Fails the build when the static output contains unresolved placeholders, unapproved
 * claims, or the wrong indexing directive for the environment.
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { faq } from '../src/content/faq.ts';

export const PLACEHOLDER = /\[[^\]]*pending[^\]]*\]|data-placeholder/i;
export const FORBIDDEN =
  /\b(billing|invoic\w*|accounting|IRD[- ]approved|CBMS[- ]compliant|AI[- ]powered|integrations?|automat\w*|testimonials?|real[- ]time|trusted by)\b/i;

/** Approved sentences that mention a forbidden topic only to say it is not offered. */
const ALLOWED_SENTENCES = faq
  .filter((item) => item.id === 'billing' || item.id === 'ird')
  .flatMap((item) => [item.question, item.answer]);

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

function htmlFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return htmlFiles(path);
    return name.endsWith('.html') ? [path] : [];
  });
}

function main() {
  const outDir = fileURLToPath(new URL('../out', import.meta.url));
  const siteEnv = process.env.NEXT_PUBLIC_SITE_ENV ?? 'development';
  const files = htmlFiles(outDir);
  const findings = files.flatMap((file) => {
    const rel = relative(outDir, file);
    // The internal design-system preview is checked separately; it is never deployed to production.
    if (rel.startsWith('design-system')) return [];
    return checkHtml(rel, readFileSync(file, 'utf8'), siteEnv);
  });
  if (findings.length) {
    for (const f of findings) console.error(`check-output: ${f.file}: ${f.problem}`);
    process.exit(1);
  }
  console.log(`check-output: ${files.length} HTML files passed (${siteEnv}).`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();

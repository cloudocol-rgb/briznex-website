/**
 * Post-build internal link check: every internal href in the static export must resolve to
 * an exported page, and every #fragment must exist as an id on the target page.
 */
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { site } from '../src/config/site.ts';

/** External links that have been reviewed and approved (D204). Anything else fails the build. */
export const APPROVED_EXTERNAL: ReadonlySet<string> = new Set([site.signIn.href]);

export interface Page {
  route: string;
  ids: Set<string>;
  links: string[];
}

export function parsePage(route: string, html: string): Page {
  const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]!));
  const links = [...html.matchAll(/<a\s[^>]*href="([^"]+)"/g)].map((m) => m[1]!);
  return { route, ids, links };
}

export function routeOf(file: string): string {
  const path = file.replace(/\\/g, '/').replace(/(\/index)?\.html$/, '');
  return path === '' || path === 'index' ? '/' : `/${path}`;
}

export function brokenLinks(pages: Page[], approvedExternal = APPROVED_EXTERNAL): string[] {
  const byRoute = new Map(pages.map((p) => [p.route, p]));
  const problems: string[] = [];
  for (const page of pages) {
    for (const href of page.links) {
      if (approvedExternal.has(href)) continue;
      if (/^(https?:|mailto:|tel:)/.test(href)) {
        problems.push(`${page.route}: external link ${href} needs review`);
        continue;
      }
      const [path = '', fragment] = href.split('#');
      const targetRoute = path === '' ? page.route : path.replace(/\/$/, '') || '/';
      const target = byRoute.get(targetRoute);
      if (!target) {
        problems.push(`${page.route}: ${href} → no page at ${targetRoute}`);
        continue;
      }
      if (fragment && !target.ids.has(fragment))
        problems.push(`${page.route}: ${href} → no #${fragment} on ${targetRoute}`);
    }
  }
  return problems;
}

function htmlFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return name === '_next' ? [] : htmlFiles(path);
    return name.endsWith('.html') ? [path] : [];
  });
}

function main() {
  const outDir = fileURLToPath(new URL('../out', import.meta.url));
  if (!existsSync(outDir)) throw new Error('Run next build first.');
  const pages = htmlFiles(outDir)
    .filter((file) => !/(^|\/)(404|_not-found)\.html$/.test(relative(outDir, file)))
    .map((file) => parsePage(routeOf(relative(outDir, file)), readFileSync(file, 'utf8')));
  const problems = brokenLinks(pages);
  if (problems.length) {
    for (const p of problems) console.error(`check-links: ${p}`);
    process.exit(1);
  }
  const count = pages.reduce((n, p) => n + p.links.length, 0);
  console.log(`check-links: ${count} internal links on ${pages.length} pages resolve.`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();

/**
 * Production release safeguards (ADR-022, docs/18-production-deployment.md).
 * Pure functions: every check returns a list of problems; an empty list means "passes".
 * They are combined by readiness.ts and tested by checks.test.ts with synthetic fixtures.
 */
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, resolve, sep } from 'node:path';
import { checkHtml, checkProductionIsolation } from '../check-output.ts';
import { inlineHashes } from '../generate-headers.ts';

export const PRODUCTION_URL = 'https://briznex.com';
export const PRODUCTION_WORKER = 'briznex-website';
export const PRODUCTION_BRANCH = 'main';
export const RELEASE_FILE = 'apps/web/release/production-release.json';
export const EXPECTED_PAGES = [
  'index.html',
  'features.html',
  'solutions.html',
  'about.html',
  'early-access.html',
];
export const SITEMAP_ROUTES = ['/', '/features', '/solutions', '/about', '/early-access'];

/** Code or identifiers that belong to the registration or staging Workers, never the website export. */
export const BACKEND_MARKERS = [
  'notification_outbox',
  'Cf-Access-Jwt-Assertion',
  'STAGING_AUTH_',
  'Basic realm=',
  'TURNSTILE_SECRET_KEY',
  'challenges.cloudflare.com/turnstile/v0/siteverify',
  'briznex-registration',
  'briznex-leads',
  'challenges.cloudflare.com',
];

const FORBIDDEN_PATH =
  /(^|\/)(design-system|test-form)(\/|\.|$)|(^|\/)(_worker\.js|_routes\.json|\.dev\.vars|wrangler\.(jsonc?|toml))$/;

export type Env = Record<string, string | undefined>;

// ---------------------------------------------------------------------------------------------
// Environment
// ---------------------------------------------------------------------------------------------

export function checkEnvironment(env: Env): string[] {
  const problems: string[] = [];
  const siteEnv = env.NEXT_PUBLIC_SITE_ENV;
  if (!siteEnv) problems.push('NEXT_PUBLIC_SITE_ENV is missing (must be "production")');
  else if (siteEnv !== 'production')
    problems.push(`NEXT_PUBLIC_SITE_ENV is "${siteEnv}" (must be "production")`);
  const url = env.NEXT_PUBLIC_SITE_URL;
  if (!url) problems.push(`NEXT_PUBLIC_SITE_URL is missing (must be ${PRODUCTION_URL})`);
  else if (url !== PRODUCTION_URL)
    problems.push(`NEXT_PUBLIC_SITE_URL is "${url}" (must be ${PRODUCTION_URL})`);
  if (env.NEXT_PUBLIC_REGISTRATION_API_URL)
    problems.push(
      'NEXT_PUBLIC_REGISTRATION_API_URL is set; production must not configure a registration API',
    );
  if (env.NEXT_PUBLIC_TURNSTILE_SITE_KEY)
    problems.push(
      'NEXT_PUBLIC_TURNSTILE_SITE_KEY is set; production has no form and must not load Turnstile',
    );
  return problems;
}

/** Cloudflare Workers Builds context: the name override and branch must match production. */
export function checkCiContext(env: Env): string[] {
  const problems: string[] = [];
  const override = env.WRANGLER_CI_OVERRIDE_NAME;
  if (override !== undefined && override !== PRODUCTION_WORKER)
    problems.push(`WRANGLER_CI_OVERRIDE_NAME is "${override}" (expected "${PRODUCTION_WORKER}")`);
  const branch = env.WORKERS_CI_BRANCH;
  if (branch !== undefined && branch !== PRODUCTION_BRANCH)
    problems.push(
      `build branch is "${branch}"; production releases come only from "${PRODUCTION_BRANCH}"`,
    );
  return problems;
}

export function checkRegistrationClosed(availability: string): string[] {
  return availability === 'closed'
    ? []
    : [`registration availability is "${availability}" (must be "closed")`];
}

// ---------------------------------------------------------------------------------------------
// Wrangler configuration
// ---------------------------------------------------------------------------------------------

/** Removes comments and trailing commas outside strings, then parses JSON(C). */
export function parseJsonc(source: string): unknown {
  let out = '';
  for (let i = 0; i < source.length; i += 1) {
    const c = source[i];
    if (c === '"') {
      const start = i;
      for (i += 1; i < source.length && source[i] !== '"'; i += 1) if (source[i] === '\\') i += 1;
      out += source.slice(start, i + 1);
    } else if (c === '/' && source[i + 1] === '/') {
      while (i < source.length && source[i] !== '\n') i += 1;
      out += '\n';
    } else if (c === '/' && source[i + 1] === '*') {
      i = source.indexOf('*/', i + 2) + 1;
    } else if (c === ',' && /^\s*[}\]]/.test(source.slice(i + 1).replace(/^\s*\/\/[^\n]*/gm, ''))) {
      // trailing comma: dropped
    } else out += c;
  }
  return JSON.parse(out);
}

const ALLOWED_KEYS = new Set([
  '$schema',
  'name',
  'compatibility_date',
  'workers_dev',
  'preview_urls',
  'assets',
]);
const ALLOWED_ASSET_KEYS = new Set(['directory', 'not_found_handling', 'html_handling']);

export function checkWranglerConfig(configPath: string, expectedPath: string): string[] {
  const problems: string[] = [];
  if (resolve(configPath) !== resolve(expectedPath))
    problems.push(
      `Wrangler configuration "${configPath}" is not the production website configuration`,
    );
  let config: Record<string, unknown>;
  try {
    config = parseJsonc(readFileSync(configPath, 'utf8')) as Record<string, unknown>;
  } catch {
    return [...problems, `Wrangler configuration "${configPath}" cannot be read`];
  }
  if (config.name !== PRODUCTION_WORKER)
    problems.push(`Worker name is "${String(config.name)}" (expected "${PRODUCTION_WORKER}")`);
  for (const key of Object.keys(config))
    if (!ALLOWED_KEYS.has(key))
      problems.push(
        `Wrangler configuration has "${key}"; the production website is static assets only`,
      );
  if (
    typeof config.compatibility_date !== 'string' ||
    !/^\d{4}-\d{2}-\d{2}$/.test(config.compatibility_date)
  )
    problems.push('compatibility_date must be a pinned YYYY-MM-DD date');
  if (config.workers_dev !== false) problems.push('workers_dev must be false');
  if (config.preview_urls !== false) problems.push('preview_urls must be false');
  const assets = (config.assets ?? {}) as Record<string, unknown>;
  for (const key of Object.keys(assets))
    if (!ALLOWED_ASSET_KEYS.has(key))
      problems.push(
        `assets.${key} is not allowed (no Worker script, bindings or run_worker_first)`,
      );
  if (assets.directory !== './out') problems.push('assets.directory must be "./out"');
  if (assets.not_found_handling !== '404-page')
    problems.push('assets.not_found_handling must be "404-page"');
  if (assets.html_handling !== 'drop-trailing-slash')
    problems.push('assets.html_handling must be "drop-trailing-slash" (ADR-012)');
  return problems;
}

// ---------------------------------------------------------------------------------------------
// Export contents
// ---------------------------------------------------------------------------------------------

export function listFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? listFiles(path) : [path];
  });
}

/** Content digest of the whole export: any added, removed or changed file changes it. */
export function exportDigest(outDir: string): string {
  const hash = createHash('sha256');
  for (const file of listFiles(outDir)
    .map((f) => relative(outDir, f).split(sep).join('/'))
    .sort()) {
    hash.update(file).update('\0');
    hash
      .update(
        createHash('sha256')
          .update(readFileSync(join(outDir, file)))
          .digest('hex'),
      )
      .update('\0');
  }
  return hash.digest('hex');
}

const ROBOTS_META = /<meta name="robots" content="([^"]*)"/g;
const CANONICAL = /<link rel="canonical" href="([^"]*)"/;

export function verifyExport(outDir: string): string[] {
  if (!existsSync(outDir) || !statSync(outDir).isDirectory())
    return [`static export "${outDir}" does not exist`];
  const problems: string[] = [];
  const files = listFiles(outDir).map((f) => relative(outDir, f).split(sep).join('/'));
  for (const page of [...EXPECTED_PAGES, '404.html', 'robots.txt', 'sitemap.xml', '_headers'])
    if (!files.includes(page)) problems.push(`export is missing ${page}`);
  for (const file of files) {
    if (FORBIDDEN_PATH.test(file))
      problems.push(`export contains a development or Worker file: ${file}`);
    if (!/\.(html|js|txt|json|xml|css|map)$/.test(file)) continue;
    const content = readFileSync(join(outDir, file), 'utf8');
    for (const f of checkProductionIsolation(file, content))
      problems.push(`${f.file}: ${f.problem}`);
    for (const marker of BACKEND_MARKERS)
      if (content.includes(marker)) problems.push(`${file}: contains backend marker "${marker}"`);
    if (!file.endsWith('.html')) continue;
    for (const f of checkHtml(file, content, 'production'))
      problems.push(`${f.file}: ${f.problem}`);
    const robots = [...content.matchAll(ROBOTS_META)].map((m) => m[1]);
    const isErrorPage = file === '404.html' || file.startsWith('_not-found');
    if (isErrorPage) {
      if (!robots.some((r) => r?.includes('noindex')))
        problems.push(`${file}: error page must be noindex`);
    } else {
      if (robots.length !== 1 || robots[0] !== 'index, follow')
        problems.push(`${file}: robots must be exactly "index, follow"`);
      const canonical = CANONICAL.exec(content)?.[1];
      if (
        !canonical ||
        (canonical !== PRODUCTION_URL && !canonical.startsWith(`${PRODUCTION_URL}/`))
      )
        problems.push(`${file}: canonical URL must be on ${PRODUCTION_URL}`);
    }
  }
  if (files.includes('_headers')) {
    const headers = readFileSync(join(outDir, '_headers'), 'utf8');
    const csp = /Content-Security-Policy: (.*)/.exec(headers)?.[1] ?? '';
    if (!csp) problems.push('_headers has no Content-Security-Policy');
    if (/'unsafe-inline'|'unsafe-eval'/.test(csp))
      problems.push("_headers CSP must not allow 'unsafe-inline' or 'unsafe-eval'");
    if (!csp.includes("frame-ancestors 'none'"))
      problems.push("_headers CSP must include frame-ancestors 'none'");
    if (csp.includes('challenges.cloudflare.com'))
      problems.push('_headers CSP allows Turnstile; production has no form');
    for (const header of [
      'X-Content-Type-Options: nosniff',
      'Referrer-Policy:',
      'Permissions-Policy:',
      'X-Frame-Options: DENY',
    ])
      if (!headers.includes(header))
        problems.push(`_headers is missing ${header.replace(':', '')}`);
    if (/X-Robots-Tag:[^\n]*noindex/i.test(headers))
      problems.push('_headers sets noindex on the production site');
    for (const file of files.filter((f) => f.endsWith('.html'))) {
      const { scripts, styles } = inlineHashes(readFileSync(join(outDir, file), 'utf8'));
      if ([...scripts, ...styles].some((h) => !csp.includes(h)))
        problems.push(`${file}: inline script or style not covered by the CSP`);
    }
  }
  if (files.includes('robots.txt')) {
    const robots = readFileSync(join(outDir, 'robots.txt'), 'utf8');
    if (!/^Allow: \/$/m.test(robots)) problems.push('robots.txt must allow crawling in production');
    if (!robots.includes(`Sitemap: ${PRODUCTION_URL}/sitemap.xml`))
      problems.push('robots.txt must reference the production sitemap');
  }
  if (files.includes('sitemap.xml')) {
    const locs = [
      ...readFileSync(join(outDir, 'sitemap.xml'), 'utf8').matchAll(/<loc>([^<]*)<\/loc>/g),
    ].map((m) => m[1] ?? '');
    const expected = SITEMAP_ROUTES.map((r) =>
      r === '/' ? `${PRODUCTION_URL}/` : `${PRODUCTION_URL}${r}`,
    );
    if (locs.length !== expected.length || expected.some((e) => !locs.includes(e)))
      problems.push(`sitemap.xml must list exactly the public routes on ${PRODUCTION_URL}`);
  }
  return problems;
}

// ---------------------------------------------------------------------------------------------
// Build manifest (ties the export to a production build of a specific commit)
// ---------------------------------------------------------------------------------------------

export interface BuildManifest {
  siteEnv: string;
  siteUrl: string;
  commit: string;
  digest: string;
  builtAt: string;
}

export function checkManifest(manifestPath: string, outDir: string, commit: string): string[] {
  if (!existsSync(manifestPath))
    return ['no production build manifest: run the production build (pnpm release:build) first'];
  let manifest: BuildManifest;
  try {
    manifest = JSON.parse(readFileSync(manifestPath, 'utf8')) as BuildManifest;
  } catch {
    return ['production build manifest cannot be read'];
  }
  const problems: string[] = [];
  if (manifest.siteEnv !== 'production')
    problems.push(`export was built for "${manifest.siteEnv}", not production`);
  if (manifest.siteUrl !== PRODUCTION_URL)
    problems.push(`export was built for ${manifest.siteUrl}, not ${PRODUCTION_URL}`);
  if (manifest.commit !== commit)
    problems.push(
      `export was built from ${manifest.commit}, not the commit being released (${commit})`,
    );
  if (!existsSync(outDir)) problems.push('static export does not exist');
  else if (exportDigest(outDir) !== manifest.digest)
    problems.push('static export changed after the production build (stale or replaced artefacts)');
  return problems;
}

// ---------------------------------------------------------------------------------------------
// Release authorisation
// ---------------------------------------------------------------------------------------------

export interface ReleaseFile {
  authorised?: unknown;
  approvedCommit?: unknown;
  approvedBy?: unknown;
  approvalReference?: unknown;
  approvedOn?: unknown;
}

/**
 * Two independent confirmations are required:
 *  1. the committed release file names the approved commit, the approver and a reference, and the
 *     commit being released is that commit (or differs from it only in the release file);
 *  2. the deploy environment confirms the same commit in BRIZNEX_RELEASE_COMMIT.
 */
export function checkReleaseAuthorisation(
  release: ReleaseFile,
  ctx: { head: string; changedSinceApproved: string[] | null; env: Env },
): string[] {
  const problems: string[] = [];
  if (release.authorised !== true)
    return ['production release is not authorised (release/production-release.json)'];
  const approved = typeof release.approvedCommit === 'string' ? release.approvedCommit : '';
  if (!/^[0-9a-f]{40}$/.test(approved))
    problems.push('approvedCommit must be a full 40-character commit hash');
  for (const field of ['approvedBy', 'approvalReference'] as const)
    if (typeof release[field] !== 'string' || !(release[field] as string).trim())
      problems.push(`${field} is required`);
  if (typeof release.approvedOn !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(release.approvedOn))
    problems.push('approvedOn must be a YYYY-MM-DD date');
  if (approved && ctx.head !== approved) {
    if (ctx.changedSinceApproved === null)
      problems.push(`commit ${ctx.head} does not descend from the approved commit ${approved}`);
    else if (ctx.changedSinceApproved.some((f) => f !== RELEASE_FILE))
      problems.push(
        `commit ${ctx.head} changes more than the release file since the approved commit ${approved}`,
      );
  }
  if (ctx.env.BRIZNEX_RELEASE_COMMIT !== approved)
    problems.push(
      'BRIZNEX_RELEASE_COMMIT must be set to the approved commit in the deploy environment',
    );
  return problems;
}

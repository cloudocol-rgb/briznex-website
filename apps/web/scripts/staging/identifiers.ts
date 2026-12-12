/**
 * Staging identifiers (private backend) and the public-preview deployment-target guard (docs/21).
 *
 * The staging configuration in the repository keeps REPLACE_WITH_ placeholders. The staging
 * workflows fill them in inside the GitHub Actions runner only, from GitHub environment variables
 * (non-secret identifiers), so the deployed configuration is: the verified source commit + these
 * identifiers, both recorded in the run summary. Nothing here is written back to the repository.
 *
 * Usage (from apps/web): node scripts/staging/identifiers.ts --mode database|web
 *   database   D1 database ID only (provisioning workflow: migrations of the private backend)
 *   web        target guard for the public staging preview (assets-only Worker, D178)
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export const STAGING_HOST = 'briznex-web-staging.cloudocol-4b6.workers.dev';
export const STAGING_URL = `https://${STAGING_HOST}`;
export const WEB_STAGING_WORKER = 'briznex-web-staging';
export const REGISTRATION_STAGING_WORKER = 'briznex-registration-staging';
export const STAGING_DATABASE = 'briznex-leads-staging';
/** Workers that the staging workflows must never touch. */
export const FORBIDDEN_WORKERS = ['briznex-website', 'briznex-registration'];

export type Mode = 'database' | 'web';
export type Identifiers = { databaseId?: string | undefined };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

export function validateIdentifiers(ids: Identifiers): string[] {
  const problems: string[] = [];
  if (!ids.databaseId) problems.push('STAGING_D1_DATABASE_ID is not set');
  else if (!UUID.test(ids.databaseId))
    problems.push('STAGING_D1_DATABASE_ID is not a lowercase D1 database UUID');
  return problems;
}

/** Replaces one placeholder value; refuses a different value already committed. */
function fill(text: string, key: string, placeholder: RegExp, value: string): string {
  const field = new RegExp(`("${key}"\\s*:\\s*")([^"]*)(")`);
  const match = field.exec(text);
  if (!match) throw new Error(`${key} not found in configuration`);
  const current = match[2] ?? '';
  if (placeholder.test(current)) return text.replace(field, `$1${value}$3`);
  if (current !== value)
    throw new Error(`${key} is already set in the repository to a different value`);
  return text;
}

/** Splits wrangler.jsonc into [before, env.staging section, from env.production on]. */
function stagingSection(jsonc: string): [string, string, string] {
  const start = jsonc.indexOf('"staging": {');
  const end = jsonc.indexOf('"production": {', start);
  if (start < 0 || end < 0) throw new Error('registration staging section not found');
  return [jsonc.slice(0, start), jsonc.slice(start, end), jsonc.slice(end)];
}

export function applyToRegistration(jsonc: string, ids: Identifiers): string {
  const [before, staging, after] = stagingSection(jsonc);
  const filled = fill(
    staging,
    'database_id',
    /^REPLACE_WITH_STAGING_DATABASE_ID$/,
    ids.databaseId ?? '',
  );
  return before + filled + after;
}

type WebStaging = Record<string, unknown> & {
  name?: string;
  main?: string;
  workers_dev?: boolean;
  preview_urls?: boolean;
  assets?: Record<string, unknown>;
};

/** Keys the public staging preview may use: a static-assets Worker and nothing else (D178). */
const ALLOWED_WEB_KEYS = ['name', 'compatibility_date', 'workers_dev', 'preview_urls', 'assets'];

/**
 * Hard guard for the public staging preview: only `briznex-web-staging`, static assets only.
 * No Worker script (so no gateway, no authentication code), no service bindings (so the
 * registration API is never forwarded), no vars or secrets, no routes or custom domains.
 */
export function checkWebTarget(webJson: string): string[] {
  const problems: string[] = [];
  const web = JSON.parse(webJson) as WebStaging;
  if (web.name !== WEB_STAGING_WORKER)
    problems.push(`web staging config deploys "${web.name}", not ${WEB_STAGING_WORKER}`);
  for (const forbidden of FORBIDDEN_WORKERS)
    if (web.name === forbidden) problems.push(`refusing to deploy ${forbidden}`);
  for (const key of Object.keys(web))
    if (!ALLOWED_WEB_KEYS.includes(key))
      problems.push(`"${key}" is not allowed: the public staging preview is static assets only`);
  if (web.workers_dev !== true || web.preview_urls !== false)
    problems.push('web staging config must use workers.dev only, without preview URLs');
  const assets = web.assets ?? {};
  if (assets.directory !== './out') problems.push('assets.directory must be ./out');
  if (assets.not_found_handling !== '404-page') problems.push('assets must use the 404 page');
  if ('binding' in assets || 'run_worker_first' in assets)
    problems.push(
      'assets must not have a binding or run a Worker first: there is no Worker script',
    );
  return problems;
}

export function identifiersFromEnv(env: Readonly<Record<string, string | undefined>>): Identifiers {
  const v = (k: string) => env[k]?.trim() || undefined;
  return { databaseId: v('STAGING_D1_DATABASE_ID') };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const i = process.argv.indexOf('--mode');
  const mode = process.argv[i + 1] as Mode;
  if (i < 0 || !['database', 'web'].includes(mode)) {
    console.error('identifiers: --mode database|web is required');
    process.exit(1);
  }
  const webPath = new URL('../../wrangler.staging.json', import.meta.url);
  const regPath = new URL('../../../registration/wrangler.jsonc', import.meta.url);
  try {
    if (mode === 'web') {
      const problems = checkWebTarget(readFileSync(webPath, 'utf8'));
      if (problems.length) {
        for (const p of problems) console.error(`identifiers: ${p}`);
        process.exit(1);
      }
      console.log(
        'identifiers: public staging target verified (briznex-web-staging, static assets only)',
      );
    } else {
      const ids = identifiersFromEnv(process.env);
      const problems = validateIdentifiers(ids);
      if (problems.length) {
        for (const p of problems) console.error(`identifiers: ${p}`);
        process.exit(1);
      }
      writeFileSync(regPath, applyToRegistration(readFileSync(regPath, 'utf8'), ids));
      console.log(
        'identifiers: database configuration applied in this runner only (not committed)',
      );
    }
  } catch (error) {
    console.error(`identifiers: ${(error as Error).message}`);
    process.exit(1);
  }
}

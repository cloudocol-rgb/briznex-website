/**
 * Protected staging identifiers and deployment-target guards (docs/21).
 *
 * The staging configuration in the repository keeps REPLACE_WITH_ placeholders. The staging
 * workflows fill them in inside the GitHub Actions runner only, from GitHub environment variables
 * (non-secret identifiers), so the deployed configuration is: the verified source commit + these
 * identifiers, both recorded in the run summary. Nothing here is written back to the repository.
 *
 * Usage (from apps/web): node scripts/staging/identifiers.ts --mode database|bootstrap|protected
 *   database   D1 database ID only (provisioning workflow: migrations)
 *   bootstrap  D1 ID + Turnstile site key; Access stays unconfigured, so the gateway answers 503
 *   protected  D1 ID + Turnstile site key + Access team domain and AUD tag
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

export type Mode = 'database' | 'bootstrap' | 'protected';
export type Identifiers = {
  databaseId?: string | undefined;
  turnstileSiteKey?: string | undefined;
  accessTeamDomain?: string | undefined;
  accessAud?: string | undefined;
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
// Same patterns the gateway enforces at runtime (worker/gateway.ts).
const TEAM_DOMAIN = /^https:\/\/[a-z0-9-]+\.cloudflareaccess\.com$/;
const AUD = /^[a-f0-9]{32,128}$/;
const SITE_KEY = /^0x[0-9A-Za-z_-]{10,64}$/;
// Cloudflare's documented always-pass/always-fail test site keys are not allowed in staging.
const TEST_SITE_KEY = /^[123]x0{20,}/;

export function validateIdentifiers(ids: Identifiers, mode: Mode): string[] {
  const problems: string[] = [];
  const need = (value: string | undefined, label: string, pattern: RegExp, hint: string) => {
    if (!value) problems.push(`${label} is not set`);
    else if (!pattern.test(value)) problems.push(`${label} is not ${hint}`);
  };
  need(ids.databaseId, 'STAGING_D1_DATABASE_ID', UUID, 'a lowercase D1 database UUID');
  if (mode === 'database') return problems;
  need(ids.turnstileSiteKey, 'STAGING_TURNSTILE_SITE_KEY', SITE_KEY, 'a Turnstile site key');
  if (ids.turnstileSiteKey && TEST_SITE_KEY.test(ids.turnstileSiteKey))
    problems.push('STAGING_TURNSTILE_SITE_KEY is a Cloudflare test key, not the staging widget');
  if (mode === 'protected') {
    need(
      ids.accessTeamDomain,
      'STAGING_ACCESS_TEAM_DOMAIN',
      TEAM_DOMAIN,
      'https://<team>.cloudflareaccess.com',
    );
    need(ids.accessAud, 'STAGING_ACCESS_AUD', AUD, 'an Access application AUD tag (hex)');
  } else if (ids.accessTeamDomain || ids.accessAud) {
    problems.push(
      'bootstrap mode must not configure Access; clear STAGING_ACCESS_* or use protected mode',
    );
  }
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

export function applyToWeb(json: string, ids: Identifiers, mode: Mode): string {
  if (mode !== 'protected') return json; // bootstrap: placeholders stay, the gateway fails closed
  let out = fill(json, 'ACCESS_TEAM_DOMAIN', /REPLACE_WITH_/, ids.accessTeamDomain ?? '');
  out = fill(out, 'ACCESS_AUD', /^REPLACE_WITH_/, ids.accessAud ?? '');
  return out;
}

type WebStaging = {
  name?: string;
  workers_dev?: boolean;
  preview_urls?: boolean;
  routes?: unknown[];
  route?: unknown;
  services?: { binding: string; service: string }[];
  vars?: Record<string, string>;
};

/** Hard guard: the staging workflows may only ever deploy the two staging Workers. */
export function checkTargets(webJson: string, registrationJsonc: string, mode: Mode): string[] {
  const problems: string[] = [];
  const web = JSON.parse(webJson) as WebStaging;
  if (web.name !== WEB_STAGING_WORKER)
    problems.push(`web staging config deploys "${web.name}", not ${WEB_STAGING_WORKER}`);
  if (web.routes?.length || web.route)
    problems.push('web staging config must not define routes or custom domains');
  if (web.workers_dev !== true || web.preview_urls !== false)
    problems.push('web staging config must use workers.dev only, without preview URLs');
  if (web.vars?.ENVIRONMENT !== 'staging') problems.push('web staging ENVIRONMENT must be staging');
  const service = web.services?.find((s) => s.binding === 'REGISTRATION')?.service;
  if (service !== REGISTRATION_STAGING_WORKER)
    problems.push(
      `REGISTRATION binding points to "${service}", not ${REGISTRATION_STAGING_WORKER}`,
    );
  const accessSet =
    !/REPLACE_WITH_/.test(web.vars?.ACCESS_TEAM_DOMAIN ?? 'REPLACE_WITH_') &&
    !/REPLACE_WITH_/.test(web.vars?.ACCESS_AUD ?? 'REPLACE_WITH_');
  if (mode === 'bootstrap' && accessSet)
    problems.push('bootstrap mode found Access configured; use protected mode');
  if (mode === 'protected' && !accessSet)
    problems.push('protected mode requires the Access team domain and AUD tag');

  // The registration Worker name is "<name>-<env>"; deploys always pass --env staging.
  const name = /^\s*"name"\s*:\s*"([^"]+)"/m.exec(registrationJsonc)?.[1];
  if (`${name}-staging` !== REGISTRATION_STAGING_WORKER)
    problems.push(`registration staging Worker would be "${name}-staging"`);
  const section = stagingSection(registrationJsonc)[1];
  if (!section.includes(`"database_name": "${STAGING_DATABASE}"`))
    problems.push(`registration staging must bind ${STAGING_DATABASE}`);
  if (/"routes"\s*:/.test(section) || !/"workers_dev"\s*:\s*false/.test(section))
    problems.push('registration staging must have no routes and no workers.dev URL');
  for (const forbidden of FORBIDDEN_WORKERS)
    if (web.name === forbidden) problems.push(`refusing to deploy ${forbidden}`);
  return problems;
}

/** True when an unauthenticated response is Cloudflare Access sending us to this team's login. */
export function isAccessLogin(
  status: number,
  location: string | null,
  ids: Pick<Identifiers, 'accessTeamDomain' | 'accessAud'>,
): boolean {
  if (status < 300 || status >= 400 || !location || !ids.accessTeamDomain) return false;
  let url: URL;
  try {
    url = new URL(location);
  } catch {
    return false;
  }
  const team = new URL(ids.accessTeamDomain);
  if (url.protocol !== 'https:' || url.host !== team.host) return false;
  if (!url.pathname.startsWith('/cdn-cgi/access/login')) return false;
  const kid = url.searchParams.get('kid');
  return kid === null || kid === ids.accessAud; // when present, kid names the Access application
}

export function identifiersFromEnv(env: NodeJS.ProcessEnv): Identifiers {
  const v = (k: string) => env[k]?.trim() || undefined;
  return {
    databaseId: v('STAGING_D1_DATABASE_ID'),
    turnstileSiteKey: v('STAGING_TURNSTILE_SITE_KEY'),
    accessTeamDomain: v('STAGING_ACCESS_TEAM_DOMAIN'),
    accessAud: v('STAGING_ACCESS_AUD'),
  };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const i = process.argv.indexOf('--mode');
  const mode = process.argv[i + 1] as Mode;
  if (i < 0 || !['database', 'bootstrap', 'protected'].includes(mode)) {
    console.error('identifiers: --mode database|bootstrap|protected is required');
    process.exit(1);
  }
  const webPath = new URL('../../wrangler.staging.json', import.meta.url);
  const regPath = new URL('../../../registration/wrangler.jsonc', import.meta.url);
  const ids = identifiersFromEnv(process.env);
  const problems = validateIdentifiers(ids, mode);
  if (problems.length) {
    for (const p of problems) console.error(`identifiers: ${p}`);
    process.exit(1);
  }
  try {
    const reg = applyToRegistration(readFileSync(regPath, 'utf8'), ids);
    const web = applyToWeb(readFileSync(webPath, 'utf8'), ids, mode);
    const targets = mode === 'database' ? [] : checkTargets(web, reg, mode);
    if (targets.length) {
      for (const p of targets) console.error(`identifiers: ${p}`);
      process.exit(1);
    }
    writeFileSync(regPath, reg);
    writeFileSync(webPath, web);
  } catch (error) {
    console.error(`identifiers: ${(error as Error).message}`);
    process.exit(1);
  }
  console.log(`identifiers: ${mode} configuration applied in this runner only (not committed)`);
}

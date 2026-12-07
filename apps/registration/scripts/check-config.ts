/**
 * Checks wrangler.jsonc environment isolation (D130). Run: pnpm check:config [--deploy <env>]
 *  - staging and production never share a database name, ID, rate-limit namespace or origin
 *  - production keeps registration closed and refuses simulated Turnstile or notifications
 *  - `--deploy <env>` additionally refuses placeholder database IDs (WP-07B readiness)
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

type EnvSection = {
  workers_dev?: boolean;
  preview_urls?: boolean;
  vars?: Record<string, string>;
  d1_databases?: { binding: string; database_name: string; database_id: string }[];
  ratelimits?: { name: string; namespace_id: string }[];
  routes?: { pattern: string }[];
};
export type WranglerConfig = { name: string; env: Record<string, EnvSection> } & EnvSection;

/** Removes comments and trailing commas outside strings, then parses JSON. */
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
      // trailing comma (allowed in JSONC): drop it
    } else out += c;
  }
  return JSON.parse(out);
}

export function readWranglerConfig(): WranglerConfig {
  return parseJsonc(
    readFileSync(new URL('../wrangler.jsonc', import.meta.url), 'utf8'),
  ) as WranglerConfig;
}

const PLACEHOLDER = /^REPLACE_WITH_/;

export function checkConfig(config: WranglerConfig, deployEnv?: string): string[] {
  const problems: string[] = [];
  if (config.d1_databases?.length || config.vars)
    problems.push('top-level config must not define bindings; every environment is explicit');
  const s = config.env.staging,
    p = config.env.production,
    l = config.env.local;
  if (!s || !p || !l) return ['local, staging and production environments are required'];
  const db = (e: EnvSection) => e.d1_databases?.find((d) => d.binding === 'DB');
  const sd = db(s),
    pd = db(p);
  if (!sd || !pd || !db(l)) problems.push('every environment needs a DB binding');
  if (sd && pd && (sd.database_name === pd.database_name || sd.database_id === pd.database_id))
    problems.push('staging and production must not reference the same database');
  const ns = (e: EnvSection) => (e.ratelimits ?? []).map((r) => r.namespace_id);
  const shared = ns(s).filter((id) => ns(p).includes(id) || ns(l).includes(id));
  if (shared.length)
    problems.push(`rate-limit namespaces shared between environments: ${shared.join(',')}`);
  for (const [name, e] of Object.entries({ local: l, staging: s, production: p }))
    if (e.vars?.ENVIRONMENT !== name) problems.push(`${name}: ENVIRONMENT must be "${name}"`);
  if (p.vars?.REGISTRATION_OPEN !== 'false')
    problems.push('production: registration must stay closed (WP-07A)');
  if (p.vars?.TURNSTILE_MODE !== 'live') problems.push('production: Turnstile must be live');
  if (p.vars?.NOTIFY_PROVIDER === 'simulated')
    problems.push('production: simulated notifications are not allowed');
  if (p.vars?.ALLOWED_ORIGINS !== 'https://briznex.com')
    problems.push('production: only https://briznex.com may call the API');
  if ((s.vars?.ALLOWED_ORIGINS ?? '').includes('://briznex.com'))
    problems.push('staging must not accept the production origin');
  if (s.workers_dev !== false || s.preview_urls !== false || s.routes?.length)
    problems.push(
      'staging registration Worker must have no public URL (workers_dev, preview_urls, routes)',
    );
  if (p.workers_dev !== false || p.preview_urls !== false)
    problems.push('production: workers_dev and preview_urls must be false');
  for (const e of [s, p])
    if (e.vars && 'TURNSTILE_SECRET_KEY' in e.vars)
      problems.push('secrets must not be committed in vars');
  if (deployEnv) {
    const target = config.env[deployEnv];
    const id = target && db(target)?.database_id;
    if (!target || deployEnv === 'local') problems.push(`unknown deploy environment ${deployEnv}`);
    else if (!id || PLACEHOLDER.test(id))
      problems.push(`${deployEnv}: database_id is a placeholder; provision in WP-07B first`);
    if (target && Object.values(target.vars ?? {}).some((v) => v.includes('REPLACE_WITH_')))
      problems.push(`${deployEnv}: vars still contain REPLACE_WITH_ placeholders`);
    if (deployEnv === 'production') problems.push('production deployment is not authorised');
  }
  return problems;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const i = process.argv.indexOf('--deploy');
  const problems = checkConfig(readWranglerConfig(), i > 0 ? process.argv[i + 1] : undefined);
  for (const p of problems) console.error(`check-config: ${p}`);
  if (problems.length) process.exit(1);
  console.log('check-config: environments isolated');
}

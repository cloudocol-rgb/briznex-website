/**
 * Writes a Wrangler `--secrets-file` (JSON, mode 0600) from environment variables that GitHub
 * Actions fills from environment secrets. Validates the values and never prints them.
 *
 * Usage (from apps/web): node scripts/staging/write-secrets.ts auth|turnstile <output path>
 *   auth       STAGING_AUTH_USERNAME + STAGING_AUTH_PASSWORD → briznex-web-staging
 *   turnstile  TURNSTILE_SECRET_KEY → briznex-registration-staging
 */
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { credentialProblems } from '../../worker/basic-auth.ts';

export type Kind = 'auth' | 'turnstile';

export function buildSecrets(
  kind: Kind,
  env: Readonly<Record<string, string | undefined>>,
): { problems: string[]; secrets: Record<string, string> } {
  if (kind === 'auth') {
    const username = env.STAGING_AUTH_USERNAME ?? '';
    const password = env.STAGING_AUTH_PASSWORD ?? '';
    const problems = credentialProblems(username, password).map(
      (p) => `STAGING_AUTH_${p.startsWith('username') ? 'USERNAME' : 'PASSWORD'}: ${p}`,
    );
    if (username && password && password.toLowerCase().includes(username.toLowerCase()))
      problems.push('STAGING_AUTH_PASSWORD must not contain the username');
    return {
      problems,
      secrets: { STAGING_AUTH_USERNAME: username, STAGING_AUTH_PASSWORD: password },
    };
  }
  const secret = env.TURNSTILE_SECRET_KEY ?? '';
  const problems = secret ? [] : ['TURNSTILE_SECRET_KEY is missing'];
  if (/^[123]x0{20,}/.test(secret))
    problems.push('TURNSTILE_SECRET_KEY is a Cloudflare test secret, not the staging widget');
  return { problems, secrets: { TURNSTILE_SECRET_KEY: secret } };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [kind, out] = process.argv.slice(2) as [Kind, string];
  if (!['auth', 'turnstile'].includes(kind) || !out) {
    console.error('write-secrets: usage: write-secrets.ts auth|turnstile <output path>');
    process.exit(1);
  }
  const { problems, secrets } = buildSecrets(kind, process.env);
  if (problems.length) {
    for (const p of problems) console.error(`write-secrets: ${p}`);
    process.exit(1);
  }
  writeFileSync(out, JSON.stringify(secrets), { mode: 0o600 });
  console.log(`write-secrets: ${kind} secrets file written (values not shown)`);
}

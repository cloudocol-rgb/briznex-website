/**
 * Production website build (pnpm release:build). Refuses to start unless the environment is
 * exactly production; never falls back to a development build. Removes any previous export,
 * builds, runs the existing output and link guards, then records a manifest that ties the export
 * to this commit and environment (.release/build-manifest.json, git-ignored, never uploaded).
 */
import { spawnSync } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { site } from '../../src/config/site.ts';
import { checkEnvironment, checkRegistrationClosed, exportDigest } from './checks.ts';
import { currentCommit, manifestPath, outDir, webDir } from './context.ts';

const fail = (problems: string[]) => {
  for (const p of problems) console.error(`release:build: ${p}`);
  process.exit(1);
};

const head = currentCommit(process.env);
const problems = [
  ...checkEnvironment(process.env),
  ...checkRegistrationClosed(site.registrationAvailability),
  ...head.problems,
];
if (problems.length) fail(problems);

rmSync(outDir, { recursive: true, force: true });
rmSync(manifestPath, { force: true });
for (const [cmd, args] of [
  [`${webDir}node_modules/.bin/next`, ['build']],
  [process.execPath, ['scripts/generate-headers.ts']],
  [process.execPath, ['scripts/check-output.ts']],
  [process.execPath, ['scripts/check-links.ts']],
] as const) {
  const r = spawnSync(cmd, [...args], { cwd: webDir, stdio: 'inherit', env: process.env });
  if (r.status !== 0) fail([`${args.join(' ')} failed`]);
}

mkdirSync(`${webDir}.release`, { recursive: true });
writeFileSync(
  manifestPath,
  JSON.stringify(
    {
      siteEnv: process.env.NEXT_PUBLIC_SITE_ENV,
      siteUrl: process.env.NEXT_PUBLIC_SITE_URL,
      commit: head.commit,
      digest: exportDigest(outDir),
      builtAt: new Date().toISOString(),
    },
    null,
    2,
  ),
);
console.log(`release:build: production export built for ${head.commit}`);

/**
 * Production deployment readiness (pnpm release:check). Every check must pass before any upload.
 * `--dry-run` reports a missing release authorisation without failing, so the rest can be
 * verified before approval; a real release never passes that flag.
 */
import { existsSync, readFileSync } from 'node:fs';
import { site } from '../../src/config/site.ts';
import {
  checkCiContext,
  checkEnvironment,
  checkManifest,
  checkRegistrationClosed,
  checkReleaseAuthorisation,
  checkWranglerConfig,
  verifyExport,
  type ReleaseFile,
} from './checks.ts';
import {
  changedSince,
  currentCommit,
  manifestPath,
  outDir,
  releaseFile,
  wranglerConfig,
} from './context.ts';

export function readiness(env: Record<string, string | undefined>, configPath: string) {
  const head = currentCommit(env);
  const release: ReleaseFile = existsSync(releaseFile)
    ? JSON.parse(readFileSync(releaseFile, 'utf8'))
    : {};
  const approved = typeof release.approvedCommit === 'string' ? release.approvedCommit : '';
  return {
    environment: checkEnvironment(env),
    ci: checkCiContext(env),
    registration: checkRegistrationClosed(site.registrationAvailability),
    wrangler: checkWranglerConfig(configPath, wranglerConfig),
    commit: head.problems,
    export: verifyExport(outDir),
    manifest: head.commit
      ? checkManifest(manifestPath, outDir, head.commit)
      : ['no commit to compare'],
    authorisation: checkReleaseAuthorisation(release, {
      head: head.commit ?? '',
      changedSinceApproved: approved ? changedSince(approved) : null,
      env,
    }),
  };
}

const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const configIndex = args.indexOf('--config');
const configPath = configIndex >= 0 ? (args[configIndex + 1] ?? '') : wranglerConfig;
const results = readiness(process.env, configPath);
let failed = false;
for (const [group, problems] of Object.entries(results)) {
  const tolerated = dryRun && group === 'authorisation';
  for (const p of problems)
    console.error(`release:check: [${group}]${tolerated ? ' (dry run, not blocking)' : ''} ${p}`);
  if (problems.length && !tolerated) failed = true;
  if (!problems.length) console.log(`release:check: [${group}] ok`);
}
if (failed) {
  console.error('release:check: NOT READY. Nothing may be uploaded.');
  process.exit(1);
}
console.log(
  dryRun
    ? 'release:check: ready apart from release authorisation (dry run)'
    : 'release:check: READY',
);

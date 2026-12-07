/**
 * The only supported way to deploy the production website (ADR-022).
 *   pnpm release:dry-run     build → verify → readiness (authorisation reported) → wrangler --dry-run
 *   pnpm release:production  build → verify → readiness (all checks blocking)   → wrangler deploy
 * Each step must succeed before the next runs. Wrangler is the pinned website dependency and is
 * always given the explicit production configuration (no automatic framework detection).
 */
import { spawnSync } from 'node:child_process';
import { wranglerBin, wranglerConfig, webDir } from './context.ts';

const mode = process.argv[2];
if (mode !== '--dry-run' && mode !== '--production') {
  console.error('release: use --dry-run or --production');
  process.exit(1);
}
const dryRun = mode === '--dry-run';

const steps: [string, string, string[]][] = [
  ['build', process.execPath, ['scripts/release/build-production.ts']],
  ['verify', process.execPath, ['scripts/release/verify-export.ts']],
  [
    'readiness',
    process.execPath,
    ['scripts/release/readiness.ts', '--config', wranglerConfig, ...(dryRun ? ['--dry-run'] : [])],
  ],
  [
    'wrangler',
    wranglerBin,
    ['deploy', '--config', wranglerConfig, ...(dryRun ? ['--dry-run'] : [])],
  ],
];
for (const [name, cmd, args] of steps) {
  console.log(`release: ${name}`);
  const r = spawnSync(cmd, args, { cwd: webDir, stdio: 'inherit', env: process.env });
  if (r.status !== 0) {
    console.error(
      `release: ${name} failed; stopping before any upload${name === 'wrangler' ? ' completed' : ''}.`,
    );
    process.exit(1);
  }
}
console.log(
  dryRun
    ? 'release: dry run complete (nothing uploaded)'
    : 'release: production deployment complete',
);

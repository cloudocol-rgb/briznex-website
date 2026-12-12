/** Git and filesystem context shared by the release scripts. */
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

export const webDir = fileURLToPath(new URL('../../', import.meta.url));
export const repoRoot = fileURLToPath(new URL('../../../../', import.meta.url));
export const outDir = `${webDir}out`;
export const manifestPath = `${webDir}.release/build-manifest.json`;
export const wranglerConfig = `${webDir}wrangler.jsonc`;
export const releaseFile = `${webDir}release/production-release.json`;
export const wranglerBin = `${webDir}node_modules/.bin/wrangler`;

function git(args: string[]): string | null {
  const r = spawnSync('git', args, { cwd: repoRoot, encoding: 'utf8' });
  return r.status === 0 ? r.stdout.trim() : null;
}

/** The commit being built or released. Workers Builds also reports it; both must agree. */
export function currentCommit(env: Record<string, string | undefined>): {
  commit: string | null;
  problems: string[];
} {
  const local = git(['rev-parse', 'HEAD']);
  const ci = env.WORKERS_CI_COMMIT_SHA;
  if (!local) return { commit: null, problems: ['cannot determine the current git commit'] };
  if (ci && ci !== local)
    return {
      commit: null,
      problems: [`WORKERS_CI_COMMIT_SHA (${ci}) differs from the checkout (${local})`],
    };
  return { commit: local, problems: [] };
}

/** Files changed between the approved commit and HEAD, or null if HEAD does not descend from it. */
export function changedSince(approved: string, cwd: string = repoRoot): string[] | null {
  if (!/^[0-9a-f]{40}$/.test(approved)) return null;
  const ancestor = spawnSync('git', ['merge-base', '--is-ancestor', approved, 'HEAD'], { cwd });
  if (ancestor.status !== 0) return null;
  const diff = spawnSync('git', ['diff', '--name-only', approved, 'HEAD'], {
    cwd,
    encoding: 'utf8',
  });
  return diff.status === 0 ? diff.stdout.split('\n').filter(Boolean) : null;
}

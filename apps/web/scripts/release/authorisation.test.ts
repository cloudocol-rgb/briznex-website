/**
 * Release authorisation against a real git history (no circular hash): the approved SOURCE
 * commit X never contains its own hash; a later release commit Y changes only the release file
 * and names X. Anything else fails closed.
 */
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { checkReleaseAuthorisation, RELEASE_FILE } from './checks.ts';
import { changedSince } from './context.ts';

function repo() {
  const dir = mkdtempSync(join(tmpdir(), 'bx-git-'));
  const git = (...args: string[]) => {
    const r = spawnSync(
      'git',
      ['-c', 'user.email=qa@example.invalid', '-c', 'user.name=QA', ...args],
      { cwd: dir, encoding: 'utf8' },
    );
    assert.equal(r.status, 0, r.stderr);
    return r.stdout.trim();
  };
  git('init', '-q', '-b', 'main');
  mkdirSync(join(dir, 'apps/web/release'), { recursive: true });
  const write = (path: string, content: string) => writeFileSync(join(dir, path), content);
  const commit = (message: string) => {
    git('add', '-A');
    git('commit', '-q', '-m', message);
    return git('rev-parse', 'HEAD');
  };
  return { dir, git, write, commit };
}

const authorised = (approvedCommit: string) => ({
  authorised: true,
  approvedCommit,
  approvedBy: 'Product owner',
  approvalReference: 'Release approval (synthetic test)',
  approvedOn: '2027-01-15',
});

test('approve source commit X, release from Y that changes only the release file: passes', () => {
  const r = repo();
  r.write('site.txt', 'website v1');
  r.write(RELEASE_FILE, JSON.stringify({ authorised: false }));
  const x = r.commit('source X');
  r.write(RELEASE_FILE, JSON.stringify(authorised(x)));
  const y = r.commit('authorise X');
  const changed = changedSince(x, r.dir);
  assert.deepEqual(changed, [RELEASE_FILE]);
  assert.deepEqual(
    checkReleaseAuthorisation(authorised(x), {
      head: y,
      changedSinceApproved: changed,
      env: { BRIZNEX_RELEASE_COMMIT: x },
    }),
    [],
  );
  // A merge into main with the same tree still changes only the release file relative to X.
  r.git('checkout', '-q', '-b', 'other', x);
  r.git('checkout', '-q', 'main');
  assert.deepEqual(changedSince(x, r.dir), [RELEASE_FILE]);
  rmSync(r.dir, { recursive: true });
});

test('any source change after approval, or an unrelated history, fails closed', () => {
  const r = repo();
  r.write('site.txt', 'website v1');
  r.write(RELEASE_FILE, JSON.stringify({ authorised: false }));
  const x = r.commit('source X');
  r.write(RELEASE_FILE, JSON.stringify(authorised(x)));
  r.write('site.txt', 'website v2 (not approved)');
  const z = r.commit('authorise X but also change the site');
  const changed = changedSince(x, r.dir);
  assert.match(
    checkReleaseAuthorisation(authorised(x), {
      head: z,
      changedSinceApproved: changed,
      env: { BRIZNEX_RELEASE_COMMIT: x },
    }).join(),
    /changes more than the release file/,
  );
  assert.equal(changedSince('f'.repeat(40), r.dir), null, 'unknown commit');
  assert.match(
    checkReleaseAuthorisation(authorised('f'.repeat(40)), {
      head: z,
      changedSinceApproved: null,
      env: { BRIZNEX_RELEASE_COMMIT: 'f'.repeat(40) },
    }).join(),
    /does not descend/,
  );
  rmSync(r.dir, { recursive: true });
});

test('without the deploy-environment confirmation an approved release still fails', () => {
  const r = repo();
  r.write(RELEASE_FILE, JSON.stringify({ authorised: false }));
  const x = r.commit('source X');
  r.write(RELEASE_FILE, JSON.stringify(authorised(x)));
  const y = r.commit('authorise X');
  assert.match(
    checkReleaseAuthorisation(authorised(x), {
      head: y,
      changedSinceApproved: changedSince(x, r.dir),
      env: {},
    }).join(),
    /BRIZNEX_RELEASE_COMMIT/,
  );
  rmSync(r.dir, { recursive: true });
});

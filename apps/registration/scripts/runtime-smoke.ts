/**
 * Runtime smoke test in the real Workers runtime (workerd via `wrangler dev --env local`) with a
 * throwaway local D1 database. Synthetic data only; nothing leaves this machine.
 * Run: pnpm --filter @briznex/registration test:runtime
 */
import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const cwd = fileURLToPath(new URL('..', import.meta.url));
const persist = mkdtempSync(join(tmpdir(), 'briznex-d1-'));
const PORT = 8799;
const BASE = `http://127.0.0.1:${PORT}`;
const PATH = '/api/v1/early-access/registrations';
const ORIGIN = 'http://localhost:4191';
const env = {
  ...process.env,
  WRANGLER_SEND_METRICS: 'false',
  CLOUDFLARE_CF_FETCH_ENABLED: 'false',
  NO_COLOR: '1',
};
const wrangler = join(cwd, 'node_modules/.bin/wrangler');
const results: string[] = [];
const ok = (name: string) => results.push(`pass  ${name}`);

function sql(command: string): Record<string, unknown>[] {
  const r = spawnSync(
    wrangler,
    [
      'd1',
      'execute',
      'DB',
      '--env',
      'local',
      '--local',
      '--persist-to',
      persist,
      '--json',
      '--command',
      command,
    ],
    { cwd, env, encoding: 'utf8' },
  );
  if (r.status !== 0) throw new Error(`d1 execute failed: ${r.stderr}`);
  return (JSON.parse(r.stdout) as { results: Record<string, unknown>[] }[])[0]?.results ?? [];
}

let n = 0;
const payload = (over: Record<string, unknown> = {}) => ({
  fullName: 'Robin Sample',
  email: 'robin.sample@example.com',
  businessName: 'Sample Distributors',
  businessType: 'distributor',
  privacyAcknowledged: true,
  marketingOptIn: false,
  noticeVersion: 'draft-unapproved',
  formVersion: 'ea-1',
  sourcePath: '/early-access/test-form',
  website: '',
  turnstileToken: `sim-pass:smoke${(n += 1)}`,
  ...over,
});
const post = (body: unknown, headers: Record<string, string> = {}) =>
  fetch(BASE + PATH, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: ORIGIN, ...headers },
    body: JSON.stringify(body),
  });

const migrate = spawnSync(
  wrangler,
  ['d1', 'migrations', 'apply', 'DB', '--env', 'local', '--local', '--persist-to', persist],
  { cwd, env, encoding: 'utf8' },
);
assert.equal(migrate.status, 0, migrate.stderr);
ok('migrations apply to a fresh local D1 database');
const tables = sql("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name").map(
  (r) => r.name,
);
assert.ok(
  ['consent_events', 'notification_outbox', 'registrations'].every((t) => tables.includes(t)),
);
const again = spawnSync(
  wrangler,
  ['d1', 'migrations', 'apply', 'DB', '--env', 'local', '--local', '--persist-to', persist],
  { cwd, env, encoding: 'utf8' },
);
assert.equal(again.status, 0);
assert.match(again.stdout + again.stderr, /No migrations to apply/i);
ok('re-applying migrations is a no-op');

const dev = spawn(
  wrangler,
  [
    'dev',
    '--env',
    'local',
    '--port',
    String(PORT),
    '--ip',
    '127.0.0.1',
    '--persist-to',
    persist,
    '--test-scheduled',
    '--show-interactive-dev-session=false',
  ],
  { cwd, env, stdio: ['ignore', 'pipe', 'pipe'] },
);
let output = '';
dev.stdout.on('data', (d) => (output += d));
dev.stderr.on('data', (d) => (output += d));

try {
  for (let i = 0; ; i += 1) {
    try {
      await fetch(BASE + '/');
      break;
    } catch {
      if (i > 120) throw new Error(`wrangler dev did not start:\n${output}`);
      await new Promise((r) => setTimeout(r, 500));
    }
  }
  ok('wrangler dev (workerd) started locally');

  const pre = await fetch(BASE + PATH, {
    method: 'OPTIONS',
    headers: { Origin: ORIGIN, 'Access-Control-Request-Method': 'POST' },
  });
  assert.equal(pre.status, 204);
  assert.equal(pre.headers.get('access-control-allow-origin'), ORIGIN);
  ok('CORS preflight for the allowed local origin');

  const first = await post(payload());
  assert.equal(first.status, 202);
  const firstBody = await first.text();
  const dup = await post(
    payload({ email: 'robin.sample@EXAMPLE.com', fullName: 'Changed Name', marketingOptIn: true }),
  );
  assert.equal(dup.status, 202);
  assert.equal(await dup.text(), firstBody);
  ok('new and duplicate registrations get identical 202 responses');

  const race = await Promise.all(
    Array.from({ length: 8 }, () => post(payload({ email: 'race@example.com' }))),
  );
  assert.ok(race.every((r) => r.status === 202));
  ok('8 concurrent duplicate requests all return 202');

  assert.equal((await post(payload({ email: 'not-an-email' }))).status, 400);
  assert.equal(
    (await post(payload({ email: 'x@example.com', turnstileToken: 'sim-fail' }))).status,
    403,
  );
  assert.equal(
    (await post(payload({ email: 'y@example.com' }), { Origin: 'https://evil.example' })).status,
    403,
  );
  const big = await fetch(BASE + PATH, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: ORIGIN },
    body: 'x'.repeat(9000),
  });
  assert.equal(big.status, 413);
  const bad = await fetch(BASE + PATH, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: ORIGIN },
    body: '{"fullName":',
  });
  assert.equal(bad.status, 400);
  ok('validation (400), verification (403), origin (403), size (413), malformed JSON (400)');

  await new Promise((r) => setTimeout(r, 1000)); // let waitUntil notifications finish
  const regs = sql('SELECT email, full_name, marketing_consent FROM registrations ORDER BY email');
  assert.deepEqual(
    regs.map((r) => r.email),
    ['race@example.com', 'robin.sample@example.com'],
  );
  assert.equal(regs[1]?.full_name, 'Robin Sample');
  assert.equal(regs[1]?.marketing_consent, 0);
  ok('local D1 holds exactly 2 registrations; the duplicate changed nothing');

  const outbox = sql('SELECT status FROM notification_outbox');
  assert.equal(outbox.length, 2);
  assert.ok(
    outbox.every((r) => r.status === 'sent'),
    JSON.stringify(outbox),
  );
  ok('each new registration has one outbox row, delivered by the simulated provider');

  sql("UPDATE notification_outbox SET status = 'pending', sent_at = NULL");
  const cron = await fetch(`${BASE}/__scheduled?cron=*/5+*+*+*+*`);
  assert.equal(cron.status, 200);
  await new Promise((r) => setTimeout(r, 500));
  assert.ok(sql('SELECT status FROM notification_outbox').every((r) => r.status === 'sent'));
  ok('Cron Trigger processes pending notifications');

  // The local rate-limit simulation counts in fixed 60-second windows. If a window boundary falls
  // during this run, the count restarts, so a fixed burst of 30 (exactly the limit) could all be
  // accepted. Send until the first 429, bounded at two full windows' worth plus one (61): within
  // that bound one window must exceed the limit of 30, so a limiter that never refuses still fails.
  const statuses: number[] = [];
  for (let i = 0; i < 61 && !statuses.includes(429); i += 1)
    statuses.push((await post(payload({ email: `rl${i}@example.com` }))).status);
  assert.ok(statuses.includes(429), statuses.join(','));
  ok(`rate-limit binding returns 429 (statuses: ${statuses.join(',')})`);

  assert.ok(!/robin|Sample|race@example/i.test(output), 'personal data in runtime logs');
  ok('runtime logs contain no submitted personal data');
} finally {
  dev.kill('SIGTERM');
  rmSync(persist, { recursive: true, force: true });
}
console.log(results.join('\n'));
console.log(`runtime-smoke: ${results.length} checks passed`);

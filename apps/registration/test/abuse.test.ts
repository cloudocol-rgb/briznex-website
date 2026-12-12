import assert from 'node:assert/strict';
import { test } from 'node:test';
import { body, count, harness } from './helpers/fixtures.ts';

const json = async (r: Response) => (await r.json()) as Record<string, unknown>;

test('per-client rate limit returns 429 with Retry-After; other clients are unaffected', async () => {
  const h = harness({ LOCAL_RATE_LIMIT_PER_MINUTE: '3' });
  const statuses = [];
  for (let i = 0; i < 5; i += 1)
    statuses.push((await h.post(body({ email: `rl${i}@example.com` }))).status);
  assert.deepEqual(statuses, [202, 202, 202, 429, 429]);
  const limited = await h.post(body({ email: 'rl9@example.com' }));
  assert.equal(limited.headers.get('Retry-After'), '60');
  assert.deepEqual(await json(limited), { ok: false, error: 'rate_limited' });
  assert.equal(
    (await h.post(body({ email: 'other@example.com' }), { ip: '198.51.100.20' })).status,
    202,
  );
  h.clock.t += 61_000;
  assert.equal((await h.post(body({ email: 'later@example.com' }))).status, 202);
});

test('rate-limit binding is used when configured; the key is a hash, never the raw IP', async () => {
  const keys: string[] = [];
  const binding = {
    limit: async ({ key }: { key: string }) => (keys.push(key), { success: true }),
  };
  const h = harness({ CLIENT_RATE_LIMITER: binding, ENDPOINT_RATE_LIMITER: binding });
  await h.post(body());
  assert.equal(keys.length, 2);
  assert.ok(keys.every((k) => !k.includes('203.0.113.7')));
  assert.match(keys[1] ?? '', /^client:[0-9a-f]{32}$/);
});

test('IPv6 clients are limited per /64; IPv4 per address', async () => {
  const { rateLimitSubject } = await import('../src/rate-limit.ts');
  assert.equal(rateLimitSubject('2001:db8:abcd:12:1:2:3:4'), '2001:db8:abcd:12::/64');
  assert.equal(rateLimitSubject('2001:db8::1'), '2001:db8:0:0::/64');
  assert.equal(rateLimitSubject('2001:0db8:0000:0012::ffff'), '2001:db8:0:12::/64');
  assert.equal(rateLimitSubject('203.0.113.7'), '203.0.113.7');
  const h = harness({ LOCAL_RATE_LIMIT_PER_MINUTE: '2' });
  const statuses = [];
  for (let i = 0; i < 3; i += 1)
    statuses.push(
      (await h.post(body({ email: `v6-${i}@example.com` }), { ip: `2001:db8:1:2::${i + 1}` }))
        .status,
    );
  assert.deepEqual(statuses, [202, 202, 429], 'rotating within one /64 does not bypass the limit');
});

test('cross-origin requests from unlisted origins are refused without CORS headers', async () => {
  const h = harness();
  for (const origin of ['https://evil.example', 'http://localhost:9999', null]) {
    const res = await h.post(body(), { origin });
    assert.equal(res.status, 403);
    assert.equal(res.headers.get('Access-Control-Allow-Origin'), null);
  }
  const preflightBad = await h.post(null, { method: 'OPTIONS', origin: 'https://evil.example' });
  assert.equal(preflightBad.status, 403);
  const preflight = await h.post(null, { method: 'OPTIONS' });
  assert.equal(preflight.status, 204);
  assert.equal(preflight.headers.get('Access-Control-Allow-Methods'), 'POST');
  assert.equal(count(h.db, 'registrations'), 0);
});

test('honeypot submissions get the normal response but are not stored', async () => {
  const h = harness();
  const res = await h.post(body({ website: 'http://spam.example' }));
  assert.equal(res.status, 202);
  assert.equal(count(h.db, 'registrations'), 0);
});

test('SQL injection strings are stored as inert text', async () => {
  const h = harness();
  const evil = "Robert'); DROP TABLE registrations;--";
  assert.equal((await h.post(body({ fullName: evil, businessName: "x' OR '1'='1" }))).status, 202);
  const row = h.db.raw
    .prepare('SELECT full_name, business_name FROM registrations')
    .get() as Record<string, string>;
  assert.equal(row.full_name, evil);
  assert.equal(count(h.db, 'registrations'), 1);
  assert.ok(
    h.db.queries.every((q) => !q.includes('DROP')),
    'values never appear in SQL text',
  );
});

test('control characters are rejected; line breaks are allowed in the free-text answer', async () => {
  const h = harness();
  assert.equal((await h.post(body({ fullName: 'Alex\u0007Bell' }))).status, 400);
  assert.equal((await h.post(body({ challenge: 'Line one\nLine two' }))).status, 202);
});

test('database failure returns a generic 503 without internal details', async () => {
  const h = harness();
  h.db.failNext(true);
  const res = await h.post(body());
  const text = await res.text();
  assert.equal(res.status, 503);
  assert.equal(text, '{"ok":false,"error":"temporarily_unavailable"}');
  assert.ok(!/sqlite|stack|simulated|database|\bat\s/i.test(text));
  assert.ok(
    h.logs.some(
      (l) => l.includes('registration_store_failed') && l.includes('"errorType":"Error"'),
    ),
  );
  assert.ok(h.logs.every((l) => !l.includes('simulated database failure')));
});

test('logs never contain submitted personal data', async () => {
  const h = harness({ NOTIFY_SIMULATE_FAILURE: 'always' });
  await h.post(
    body({
      fullName: 'Pat Sentinel',
      email: 'pat.sentinel@example.com',
      phone: '+977 9811111111',
      challenge: 'SecretChallengeText',
      businessName: 'SentinelBiz',
    }),
  );
  await h.post(body({ email: 'bad' }));
  await h.post(body({ turnstileToken: 'sim-fail' }));
  await h.settle();
  await h.scheduled();
  const all = h.logs.join('\n');
  assert.ok(h.logs.length > 3);
  for (const secret of [
    'Pat',
    'Sentinel',
    'pat.sentinel',
    '9811111111',
    'SecretChallengeText',
    'SentinelBiz',
    '203.0.113.7',
    'sim-',
  ])
    assert.ok(!all.includes(secret), secret);
});

test('responses never echo submitted values', async () => {
  const h = harness();
  const res = await h.post(body({ email: '<script>alert(1)</script>@x.com' }));
  const text = await res.text();
  assert.ok(!text.includes('script'));
  assert.equal(res.headers.get('Content-Type'), 'application/json; charset=utf-8');
  assert.equal(res.headers.get('X-Content-Type-Options'), 'nosniff');
});

test('the client limit is checked before the body is read, so invalid requests count too', async () => {
  // WP-07C: the hosted probe sends invalid bodies. A 400 therefore means the limiter allowed the
  // request; it can never mask a rate-limit decision.
  const h = harness({ LOCAL_RATE_LIMIT_PER_MINUTE: '3' });
  const statuses = [];
  for (let i = 0; i < 5; i += 1) statuses.push((await h.post({})).status);
  assert.deepEqual(statuses, [400, 400, 400, 429, 429]);
  const limited = await h.post({});
  assert.equal(limited.headers.get('Retry-After'), '60');
  assert.equal(limited.headers.get('X-Content-Type-Options'), 'nosniff');
  assert.match(limited.headers.get('Cache-Control') ?? '', /no-store/);
  assert.deepEqual(await json(limited), { ok: false, error: 'rate_limited' });
  assert.equal(count(h.db, 'registrations'), 0, 'nothing was stored');
});

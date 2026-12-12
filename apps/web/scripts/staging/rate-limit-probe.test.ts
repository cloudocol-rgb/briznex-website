import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  isRegistrationRateLimit,
  runRateLimitProbe,
  type ProbeResponse,
} from './rate-limit-probe.ts';

const rejected: ProbeResponse = {
  status: 400,
  contentType: 'application/json; charset=utf-8',
  retryAfter: null,
  nosniff: 'nosniff',
  cacheControl: 'no-store',
  body: '{"ok":false,"error":"validation_failed","fields":{}}',
};
const limited: ProbeResponse = {
  ...rejected,
  status: 429,
  retryAfter: '60',
  body: '{"ok":false,"error":"rate_limited"}',
};
const gatewayLimited: ProbeResponse = {
  status: 429,
  contentType: 'text/plain; charset=utf-8',
  retryAfter: '60',
  nosniff: 'nosniff',
  cacheControl: 'private, no-store',
  body: 'Too many requests.',
};

function sequence(...responses: ProbeResponse[]) {
  let i = 0;
  return async () => responses[Math.min(i++, responses.length - 1)]!;
}
const noSleep = { sleep: async () => {} };

test('passes on the registration Worker 429 after paced rejections, and stops there', async () => {
  const sleeps: number[] = [];
  const result = await runRateLimitProbe({
    send: sequence(...Array(15).fill(rejected), limited, rejected),
    sleep: async (ms) => void sleeps.push(ms),
  });
  assert.equal(result.pass, true, result.problems.join());
  assert.equal(result.firstLimitedAt, 16);
  assert.equal(result.requests, 16, 'no requests after the first 429');
  assert.equal(sleeps.length, 15);
  assert.ok(
    sleeps.every((ms) => ms === 1000),
    'default pacing is one request per second',
  );
});

test('reproduces the hosted failure: never limited within the bound is a FAIL, not a pass', async () => {
  const result = await runRateLimitProbe({ send: sequence(rejected), ...noSleep });
  assert.equal(result.pass, false);
  assert.equal(result.requests, 30, 'default bound is 30 requests');
  assert.match(result.problems.join(), /no 429 within 30 requests spaced 1000 ms/);
});

test('a 429 from the gateway sign-in limiter does not count as the registration limit', async () => {
  const result = await runRateLimitProbe({ send: sequence(rejected, gatewayLimited), ...noSleep });
  assert.equal(result.pass, false);
  assert.match(result.problems.join(), /came from the gateway/);
  assert.match(result.problems.join(), /error code is undefined/);
});

test('the 429 must carry rate_limited, Retry-After 60, nosniff and no-store', () => {
  assert.deepEqual(isRegistrationRateLimit(limited), []);
  assert.match(isRegistrationRateLimit({ ...limited, retryAfter: '30' }).join(), /Retry-After/);
  assert.match(isRegistrationRateLimit({ ...limited, retryAfter: null }).join(), /Retry-After/);
  assert.match(
    isRegistrationRateLimit({ ...limited, body: '{"ok":false,"error":"forbidden_origin"}' }).join(),
    /not "rate_limited"/,
  );
  assert.match(isRegistrationRateLimit({ ...limited, nosniff: null }).join(), /nosniff/);
  assert.match(isRegistrationRateLimit({ ...limited, cacheControl: null }).join(), /no-store/);
  assert.match(isRegistrationRateLimit(rejected).join(), /not 429/);
});

test('any stored (2xx) or unexpected response stops the probe as a failure', async () => {
  const stored = await runRateLimitProbe({
    send: sequence(rejected, { ...rejected, status: 202, body: '{"ok":true}' }),
    ...noSleep,
  });
  assert.equal(stored.pass, false);
  assert.match(stored.problems.join(), /must never be stored/);
  const other = await runRateLimitProbe({
    send: sequence({ ...rejected, status: 403 }),
    ...noSleep,
  });
  assert.equal(other.pass, false);
  assert.match(other.problems.join(), /returned 403/);
});

test('bounds and pacing are capped so the probe can neither flood nor stall', async () => {
  let calls = 0;
  const sleeps: number[] = [];
  await runRateLimitProbe({
    send: async () => (calls++, rejected),
    maxRequests: 10_000,
    spacingMs: 1,
    sleep: async (ms) => void sleeps.push(ms),
  });
  assert.equal(calls, 40, 'at most 40 requests');
  assert.ok(
    sleeps.every((ms) => ms === 250),
    'at least 250 ms apart',
  );
  calls = 0;
  await runRateLimitProbe({ send: async () => (calls++, rejected), maxRequests: 1, ...noSleep });
  assert.equal(calls, 12, 'at least 12 requests, more than the configured limit of 10');
});

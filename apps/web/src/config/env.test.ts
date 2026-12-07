import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parsePublicEnv } from './env.ts';

test('defaults to a non-indexable development environment', () => {
  assert.deepEqual(parsePublicEnv({}), {
    siteEnv: 'development',
    siteUrl: 'http://localhost:3000',
    indexable: false,
  });
});

test('only production is indexable, and only on https://briznex.com', () => {
  assert.equal(
    parsePublicEnv({
      NEXT_PUBLIC_SITE_ENV: 'production',
      NEXT_PUBLIC_SITE_URL: 'https://briznex.com',
    }).indexable,
    true,
  );
  assert.equal(
    parsePublicEnv({
      NEXT_PUBLIC_SITE_ENV: 'staging',
      NEXT_PUBLIC_SITE_URL: 'https://staging.briznex.com',
    }).indexable,
    false,
  );
  assert.throws(() =>
    parsePublicEnv({
      NEXT_PUBLIC_SITE_ENV: 'production',
      NEXT_PUBLIC_SITE_URL: 'https://staging.briznex.com',
    }),
  );
});

test('rejects unknown environments and relative URLs', () => {
  assert.throws(() => parsePublicEnv({ NEXT_PUBLIC_SITE_ENV: 'prod' }));
  assert.throws(() => parsePublicEnv({ NEXT_PUBLIC_SITE_URL: '/relative' }));
});

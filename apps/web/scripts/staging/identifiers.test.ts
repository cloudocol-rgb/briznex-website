import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import {
  applyToRegistration,
  applyToWeb,
  checkTargets,
  isAccessLogin,
  validateIdentifiers,
} from './identifiers.ts';

const web = readFileSync(new URL('../../wrangler.staging.json', import.meta.url), 'utf8');
const reg = readFileSync(new URL('../../../registration/wrangler.jsonc', import.meta.url), 'utf8');
// Synthetic identifiers in the documented formats; none belongs to a real resource.
const ids = {
  databaseId: '00000000-1111-4222-8333-444444444444',
  turnstileSiteKey: '0x4AAAAAAAsyntheticKey01',
  accessTeamDomain: 'https://example-team.cloudflareaccess.com',
  accessAud: 'a'.repeat(64),
};

test('identifier formats are enforced per mode', () => {
  assert.deepEqual(validateIdentifiers(ids, 'protected'), []);
  assert.deepEqual(validateIdentifiers({ databaseId: ids.databaseId }, 'database'), []);
  assert.deepEqual(
    validateIdentifiers(
      { databaseId: ids.databaseId, turnstileSiteKey: ids.turnstileSiteKey },
      'bootstrap',
    ),
    [],
  );
  assert.match(validateIdentifiers({}, 'database').join(), /STAGING_D1_DATABASE_ID is not set/);
  assert.match(
    validateIdentifiers(
      { ...ids, databaseId: 'REPLACE_WITH_STAGING_DATABASE_ID' },
      'database',
    ).join(),
    /UUID/,
  );
  assert.match(validateIdentifiers({ ...ids, accessAud: undefined }, 'protected').join(), /AUD/);
  assert.match(
    validateIdentifiers(
      { ...ids, accessTeamDomain: 'https://evil.example.com' },
      'protected',
    ).join(),
    /cloudflareaccess/,
  );
  assert.match(validateIdentifiers(ids, 'bootstrap').join(), /must not configure Access/);
  assert.match(
    validateIdentifiers(
      { ...ids, turnstileSiteKey: '1x00000000000000000000AA' },
      'protected',
    ).join(),
    /test key/,
  );
});

test('identifiers fill placeholders only, and refuse a conflicting committed value', () => {
  const r = applyToRegistration(reg, ids);
  assert.match(r, new RegExp(`"database_id": "${ids.databaseId}"`));
  assert.doesNotMatch(r, /REPLACE_WITH_STAGING_DATABASE_ID/);
  assert.equal(applyToRegistration(r, ids), r); // idempotent
  assert.throws(() =>
    applyToRegistration(r, { ...ids, databaseId: ids.databaseId.replace('0', '9') }),
  );
  assert.equal(applyToWeb(web, ids, 'bootstrap'), web); // bootstrap keeps Access unconfigured
  const w = JSON.parse(applyToWeb(web, ids, 'protected')) as { vars: Record<string, string> };
  assert.equal(w.vars.ACCESS_TEAM_DOMAIN, ids.accessTeamDomain);
  assert.equal(w.vars.ACCESS_AUD, ids.accessAud);
});

test('only the two staging Workers can be targeted', () => {
  const r = applyToRegistration(reg, ids);
  assert.deepEqual(checkTargets(web, r, 'bootstrap'), []);
  assert.deepEqual(checkTargets(applyToWeb(web, ids, 'protected'), r, 'protected'), []);
  assert.match(checkTargets(web, r, 'protected').join(), /requires the Access/);
  const prod = JSON.stringify({ ...JSON.parse(web), name: 'briznex-website' });
  assert.match(checkTargets(prod, r, 'bootstrap').join(), /refusing to deploy briznex-website/);
  const routed = JSON.stringify({ ...JSON.parse(web), routes: [{ pattern: 'briznex.com/*' }] });
  assert.match(checkTargets(routed, r, 'bootstrap').join(), /routes/);
  const rebound = JSON.stringify({
    ...JSON.parse(web),
    services: [{ binding: 'REGISTRATION', service: 'briznex-registration-production' }],
  });
  assert.match(checkTargets(rebound, r, 'bootstrap').join(), /REGISTRATION binding/);
  assert.match(
    checkTargets(
      web,
      r.replace('"name": "briznex-registration"', '"name": "briznex-website"'),
      'bootstrap',
    ).join(),
    /registration staging Worker/,
  );
});

test('Access verification accepts only this team’s login redirect', () => {
  const login = `https://example-team.cloudflareaccess.com/cdn-cgi/access/login/briznex-web-staging.cloudocol-4b6.workers.dev?kid=${ids.accessAud}&redirect_url=%2F`;
  assert.equal(isAccessLogin(302, login, ids), true);
  assert.equal(isAccessLogin(302, login.replace(ids.accessAud, 'b'.repeat(64)), ids), false);
  assert.equal(isAccessLogin(302, login.replace('example-team', 'other-team'), ids), false);
  assert.equal(isAccessLogin(200, null, ids), false);
  assert.equal(isAccessLogin(503, null, ids), false); // bootstrap is not Access
  assert.equal(isAccessLogin(403, null, ids), false); // gateway denial is not Access either
  assert.equal(isAccessLogin(302, 'https://example-team.cloudflareaccess.com/other', ids), false);
});

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { body, count, harness } from './helpers/fixtures.ts';

const json = async (r: Response) => (await r.json()) as Record<string, unknown>;

test('valid registration returns 202 and stores the approved fields only', async () => {
  const h = harness();
  const res = await h.post(
    body({ phone: '+977 9800000000', challenge: 'Keeping stock counts aligned.' }),
  );
  assert.equal(res.status, 202);
  assert.deepEqual(await json(res), { ok: true, status: 'received' });
  const row = h.db.raw.prepare('SELECT * FROM registrations').get() as Record<string, unknown>;
  assert.equal(row.full_name, 'Alex Example');
  assert.equal(row.email_normalised, 'alex.example@gmail.com');
  assert.equal(row.business_type, 'wholesaler');
  assert.equal(row.phone, '+977 9800000000');
  assert.equal(row.marketing_consent, 0);
  assert.equal(row.privacy_notice_version, 'draft-unapproved');
  assert.deepEqual(Object.keys(row).sort(), [
    'business_name',
    'business_type',
    'challenge',
    'created_at',
    'email',
    'email_normalised',
    'form_version',
    'full_name',
    'id',
    'marketing_consent',
    'phone',
    'privacy_notice_version',
    'source_path',
    'updated_at',
  ]);
  assert.equal(count(h.db, 'notification_outbox'), 1);
  assert.equal(res.headers.get('Cache-Control'), 'no-store');
  assert.equal(res.headers.get('Access-Control-Allow-Origin'), 'http://localhost:4191');
});

test('optional fields may be omitted, empty or null', async () => {
  const h = harness();
  for (const [i, extra] of [
    { phone: undefined, challenge: undefined },
    { phone: null, challenge: null },
    { phone: '', challenge: '  ' },
  ].entries()) {
    const res = await h.post(body({ email: `opt${i}@example.com`, ...extra }));
    assert.equal(res.status, 202);
  }
  const rows = h.db.raw.prepare('SELECT phone, challenge FROM registrations').all() as Record<
    string,
    unknown
  >[];
  for (const r of rows) assert.deepEqual({ ...r }, { phone: null, challenge: null });
});

test('missing required fields are reported per field', async () => {
  const h = harness();
  const res = await h.post(
    body({ fullName: '', email: undefined, businessName: ' ', businessType: undefined }),
  );
  assert.equal(res.status, 400);
  assert.deepEqual(await json(res), {
    ok: false,
    error: 'validation_failed',
    fields: {
      fullName: 'required',
      email: 'required',
      businessName: 'required',
      businessType: 'required',
    },
  });
  assert.equal(count(h.db, 'registrations'), 0);
});

test('invalid email addresses are rejected; personal providers are accepted', async () => {
  const h = harness();
  for (const email of [
    'alex@example',
    'alex example@x.com',
    '@example.com',
    'a@b.c',
    `${'a'.repeat(65)}@example.com`,
    'alex@exa\u0000mple.com',
  ]) {
    const res = await h.post(body({ email }));
    assert.equal(res.status, 400, email);
    assert.equal(((await json(res)).fields as Record<string, string>).email, 'invalid', email);
  }
  for (const email of [
    'someone@gmail.com',
    'someone@yahoo.com',
    'someone@outlook.com',
    'someone@hotmail.com',
  ])
    assert.equal((await h.post(body({ email }))).status, 202, email);
});

test('unknown business types are rejected', async () => {
  const h = harness();
  for (const businessType of ['Wholesaler', 'manufacturer', 7, ['trader']]) {
    const res = await h.post(body({ businessType }));
    assert.equal(((await json(res)).fields as Record<string, string>).businessType, 'invalid');
  }
});

test('oversized fields are rejected', async () => {
  const h = harness();
  const res = await h.post(
    body({
      fullName: 'a'.repeat(101),
      businessName: 'b'.repeat(151),
      challenge: 'c'.repeat(501),
      phone: '+977 ' + '9'.repeat(20),
    }),
  );
  assert.deepEqual((await json(res)).fields, {
    fullName: 'too_long',
    businessName: 'too_long',
    phone: 'too_long',
    challenge: 'too_long',
  });
});

test('privacy acknowledgement is required and must be exactly true', async () => {
  const h = harness();
  for (const privacyAcknowledged of [false, 'true', 1, undefined]) {
    const res = await h.post(body({ privacyAcknowledged }));
    assert.equal(
      ((await json(res)).fields as Record<string, string>).privacyAcknowledged,
      'required',
    );
  }
});

test('marketing consent is optional, recorded separately and never required', async () => {
  const h = harness();
  assert.equal(
    (await h.post(body({ email: 'no-mkt@example.com', marketingOptIn: undefined }))).status,
    202,
  );
  assert.equal(
    (await h.post(body({ email: 'yes-mkt@example.com', marketingOptIn: true }))).status,
    202,
  );
  assert.equal(
    (await h.post(body({ email: 'bad-mkt@example.com', marketingOptIn: 'yes' }))).status,
    400,
  );
  const events = h.db.raw
    .prepare('SELECT kind FROM consent_events ORDER BY id')
    .all()
    .map((e) => (e as { kind: string }).kind);
  assert.deepEqual(events, ['privacy_acknowledged', 'privacy_acknowledged', 'marketing_opt_in']);
});

test('outdated notice or form versions are rejected', async () => {
  const h = harness();
  const res = await h.post(body({ noticeVersion: 'v0', formVersion: 'ea-0' }));
  assert.deepEqual((await json(res)).fields, {
    noticeVersion: 'outdated',
    formVersion: 'outdated',
  });
});

test('invalid request structures are rejected without detail', async () => {
  const h = harness();
  for (const raw of ['[]', 'null', '"text"', '42', '{"fullName":', '{}{}']) {
    const res = await h.post(null, { raw });
    assert.equal(res.status, raw === '{}{}' || raw === '{"fullName":' ? 400 : 400);
    assert.deepEqual(await json(res), { ok: false, error: 'invalid_request' });
  }
  const extra = await h.post(body({ isAdmin: true }));
  assert.deepEqual(await json(extra), { ok: false, error: 'invalid_request' });
  const badToken = await h.post(body({ turnstileToken: 'x'.repeat(2049) }));
  assert.equal(badToken.status, 400);
});

test('wrong method, path, content type and oversized bodies', async () => {
  const h = harness();
  const get = await h.post(null, { method: 'GET' });
  assert.equal(get.status, 405);
  assert.equal(get.headers.get('Allow'), 'POST, OPTIONS');
  for (const method of ['PUT', 'DELETE', 'PATCH'])
    assert.equal((await h.post(body(), { method })).status, 405);
  assert.equal((await h.post(body(), { headers: { 'Content-Type': 'text/plain' } })).status, 415);
  assert.equal(
    (await h.post(body(), { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }))
      .status,
    415,
  );
  const big = await h.post(null, { raw: JSON.stringify(body({ challenge: 'x'.repeat(9000) })) });
  assert.equal(big.status, 413);
  const declared = await h.post(body(), { headers: { 'Content-Length': '100000' } });
  assert.equal(declared.status, 413);
  const other = await (async () => {
    const { handleRequest } = await import('../src/handler.ts');
    return handleRequest(
      new Request('http://localhost:8787/api/v1/other', { method: 'POST' }),
      h.env,
      { waitUntil() {} },
      h.deps,
    );
  })();
  assert.equal(other.status, 404);
});

test('closed registration is answered before the body is read or stored', async () => {
  const h = harness({ REGISTRATION_OPEN: 'false' });
  const res = await h.post(body());
  assert.equal(res.status, 403);
  assert.deepEqual(await json(res), { ok: false, error: 'registration_closed' });
  assert.equal(count(h.db, 'registrations'), 0);
  assert.equal(h.db.queries.length, 0);
});

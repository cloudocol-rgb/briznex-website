---
status: WP-07A implemented; WP-07B staging prepared (not provisioned); WP-07C not authorised
version: 1.1
owner: Engineering
approval_gate: WP-07A acceptance; WP-07B authorisation
last_reviewed: 2026-12-07
---

# Early-access registration service

**Status:**
- Local development and automated tests only.
- No remote Cloudflare resource, Turnstile key or email provider exists.
- Production registration is closed, and the production configuration fails closed for other reasons too (§6).

## 1. Architecture

```
Browser (briznex.com, static export)          Registration Worker (apps/registration)
  /early-access  → closed panel (production)    POST /api/v1/early-access/registrations
  /early-access/test-form → dev/staging only ─▶  handler.ts   routing, order of checks, responses
                                                 config.ts    environment parsing, fail closed
                                                 contract.ts  request schema and validation
                                                 verification.ts  Turnstile live | simulated
                                                 rate-limit.ts    Rate Limiting bindings
                                                 repository.ts    D1 writes (one batch)
                                                 notifications.ts outbox processor + provider
                                                 retention.ts     purge and erasure
                                                 log.ts           structured logs, no personal data
                                               Cron Trigger (*/5) → outbox retries + retention
                                               D1 (SQLite): registrations, consent_events,
                                                            notification_outbox
```

**Separation:**
- The marketing site stays a static export with no server code (ADR-001). The Worker is a separate workspace package with its own configuration and tests (ADR-003, ADR-020).
- Validation, spam protection, rate limiting, database access, notifications and configuration are separate modules behind small interfaces. Tests replace them without network access.

**Queue or outbox?** No separate queue is used. At the expected volume (hundreds to low thousands of registrations a month), a D1 outbox gives:
- atomic creation with the registration
- retries through a Cron Trigger
- operational visibility with SQL

Cloudflare Queues would add another resource and its own delivery semantics, which this volume doesn't need. Re-assess only if notification volume or latency requirements grow substantially.

## 2. Repository structure

```
apps/registration/
  wrangler.jsonc         local / staging / production environments (no secrets)
  .dev.vars.example      local secrets template (.dev.vars is git-ignored)
  migrations/0001_initial.sql
  src/                   modules listed in §1; index.ts is the Worker entry
  test/                  55 node:test tests; helpers/d1-sqlite.ts runs the real migration
  scripts/check-config.ts   environment isolation and deploy-readiness check
  scripts/runtime-smoke.ts  12 checks in workerd with a throwaway local D1
apps/web/src/lib/registration-client.ts   test-form client (dev/staging builds only)
```

## 3. API contract v1

`POST /api/v1/early-access/registrations` (also answers `OPTIONS` for CORS).

| Aspect | Rule |
|---|---|
| Content type | `application/json` (optionally `; charset=utf-8`); anything else → 415 |
| Body size | ≤ 8,192 bytes (declared or streamed); larger → 413 |
| Origin | Must be on `ALLOWED_ORIGINS`; otherwise 403 with no CORS headers |
| Structure | A JSON object with only the keys below; anything else → 400 `invalid_request` |

**Fields:**

| Field | Required | Rule |
|---|---|---|
| `fullName` | Yes | 2–100 characters after trimming; no control characters |
| `email` | Yes | ≤ 254 (local part ≤ 64); `x@y.zz` shape; **personal providers accepted** |
| `businessName` | Yes | 2–150 characters |
| `businessType` | Yes | `trader` · `wholesaler` · `distributor` · `retailer` · `importer_exporter` · `other_trading` · `other` |
| `phone` | No | Empty or `+` country code, digits and spaces, ≤ 20 |
| `challenge` | No | ≤ 500 characters; line breaks allowed |
| `privacyAcknowledged` | Yes | Must be `true` |
| `marketingOptIn` | No | Boolean; default false; **never required** |
| `noticeVersion`, `formVersion` | Yes | Must equal the configured versions (otherwise `outdated`) |
| `sourcePath` | Yes | `/` path, ≤ 64 characters |
| `website` | No | Honeypot: must be empty |
| `turnstileToken` | Yes (in practice) | ≤ 2,048 characters; verified server-side |

**Responses.** Every response is JSON with `Cache-Control: no-store`, `nosniff`, `Referrer-Policy: no-referrer` and `default-src 'none'`.

| Status | Body | When |
|---|---|---|
| 202 | `{"ok":true,"status":"received"}` | New registration, **repeat registration** or honeypot. Identical in each case |
| 400 | `{"ok":false,"error":"invalid_request"}` | Malformed JSON, wrong structure, unexpected keys |
| 400 | `{"ok":false,"error":"validation_failed","fields":{"email":"invalid"}}` | Codes: `required`, `invalid`, `too_long`, `outdated`. No values are echoed |
| 403 | `forbidden_origin` · `verification_failed` · `registration_closed` | Closed is answered **before the body is read** |
| 404 / 405 | `not_found` · `method_not_allowed` (with `Allow: POST, OPTIONS`) | — |
| 413 / 415 | `payload_too_large` · `unsupported_media_type` | — |
| 429 | `rate_limited`, `Retry-After: 60` | — |
| 503 | `temporarily_unavailable`, `Retry-After` | Invalid configuration, Turnstile outage or misconfiguration, database failure, unexpected error |

**Order of checks:**
1. route
2. method
3. preflight
4. **registration open?**
5. configuration
6. Origin
7. rate limits
8. content type
9. size
10. JSON
11. schema
12. honeypot
13. Turnstile (after validation, so single-use tokens aren't spent on invalid input)
14. store

**Leakage controls:** stack traces, SQL, identifiers and input values never appear in responses. Logs carry only event names, opaque references and short codes (tested).

## 4. Database (D1) and migrations

**Tables** (`migrations/0001_initial.sql`):
- **`registrations`:**
  - `id` (UUID reference)
  - `email_normalised` (**UNIQUE**), `email`, `full_name`, `business_name`
  - `business_type` (CHECK), `phone`, `challenge`
  - `privacy_notice_version`, `marketing_consent`, `form_version`, `source_path`
  - `created_at`, `updated_at`
- **`consent_events`** (append-only): `privacy_acknowledged`, `marketing_opt_in` or `marketing_withdrawn`, with the notice version, wording version and time.
- **`notification_outbox`:** one row per registration (UNIQUE `registration_id`), with status, attempts, `next_attempt_at`, claim and lease, a short `last_error` code and `sent_at`.

**Not stored:** IP addresses, user agents, Turnstile tokens, analytics, or a log of repeat submissions.

**Writes:**
- A new registration, its consent events and its outbox row are one `batch()`. D1 documents batches as one SQLite transaction.
- Every query uses bound parameters (an injection test confirms values never reach SQL text).

**Duplicate protection (D57, D123):**
- `INSERT … ON CONFLICT(email_normalised) DO NOTHING`. Dependent inserts select by this request's new ID, so they write nothing for a duplicate.
- The UNIQUE constraint makes concurrent requests safe: D1 serialises writes, and SQLite enforces the constraint. Tested with 25 concurrent requests in Node SQLite, and 8 in workerd with local D1.

**Email normalisation (D135, supersedes the case-folding part of D123):**
- Applied: trim; Unicode NFC (the same visible characters typed differently compare equal); domain lower-cased and converted to its ASCII (IDNA) form, because domain names are case-insensitive and have exactly one ASCII form.
- **Local part kept exactly as entered.** RFC 5321 allows case-sensitive mailboxes, so `Alex@` and `alex@` are treated as different addresses.
- Not applied: lower-casing the local part, NFKC compatibility folding, dot or `+tag` stripping, or any provider-specific alias rule.
- Consequence: the same person typing different capitalisation may register twice. That is harmless; merging two different people's addresses would not be.

**Migrations:** managed by Wrangler (`migrations_dir`, tracked in D1's `d1_migrations` table).

| Task | Command |
|---|---|
| Local | `pnpm --filter @briznex/registration db:migrate:local` |
| Remote (WP-07B, not run) | `wrangler d1 migrations apply DB --env staging --remote` |

Migrations are forward-only. The rollback procedure is in `16-registration-runbook.md`.

## 5. Duplicates, consent and changes

- A repeat registration never changes any field or consent record, and never creates a second notification.
- It receives exactly the same response and headers as a new one.
- Repeat submissions are **not logged** (D124).
- Changing details or withdrawing marketing consent needs a verified-email workflow. That is not built and is separately controlled. The `marketing_withdrawn` event type is reserved for it.

## 6. Configuration and secrets

| Setting | Local | Staging (planned) | Production (planned) |
|---|---|---|---|
| `DB` binding | Local D1 (temp or `.wrangler/`) | `briznex-leads-staging` (not created) | `briznex-registration-production` (placeholder only) |
| `CLIENT_RATE_LIMITER` / `ENDPOINT_RATE_LIMITER` | Local simulation 30 / 200 per 60 s | 10 / 200 (ns 1101/1102) | 10 / 200 (ns 1201/1202) |
| `ENVIRONMENT` | local | staging | production |
| `REGISTRATION_OPEN` | true | **false** | **false** (also enforced by `check-config`) |
| `ALLOWED_ORIGINS` | localhost:3000, :4191 | `https://briznex-web-staging.<workers subdomain>.workers.dev` (placeholder until the account subdomain is known) | https://briznex.com |
| `TURNSTILE_MODE` | simulated | live | live |
| `TURNSTILE_SECRET_KEY` | not needed | secret (`wrangler secret put`); Cloudflare dummy key allowed | secret; **dummy keys refused** |
| `TURNSTILE_EXPECTED_HOSTNAMES` / `_ACTION` | — / early_access | `briznex-web-staging.<workers subdomain>.workers.dev` / early_access | briznex.com / early_access |
| `PRIVACY_NOTICE_VERSION`, `CONSENT_WORDING_VERSION` | draft-unapproved | draft-unapproved | Set after legal approval |
| `PRIVACY_DECISIONS_APPROVED` | false | false | **Must be true** before production accepts anything |
| `NOTIFY_PROVIDER` / `NOTIFY_RECIPIENT` | simulated / example.invalid | simulated | **unselected**; must be a real, approved provider |
| `NOTIFY_*` retry settings | 5 attempts, 60 s base, 1 h cap, 120 s lease, batch 10 | Same | Same |
| `RETENTION_REGISTRATION_DAYS` / `_NOTIFICATION_DAYS` | 730 / 30 (provisional) | 30 / 7 | Provisional; legal decision |

**Fail-closed rules (`config.ts`, tested):**
- The configuration is rejected when any of these hold:
  - a value is missing or invalid
  - the simulated verifier is used outside `local`
  - failure injection is used outside `local`
  - production uses a dummy Turnstile secret
  - production has not approved the privacy decisions
  - production uses simulated notifications
  - staging or production has no rate-limit bindings
  - an origin doesn't suit the environment
- A rejected configuration means every registration gets 503 and the Cron job skips.

**Isolation (`check-config.ts`, tested):**
- Staging and production never share a database name or ID, rate-limit namespace or origin.
- `--deploy <env>` refuses placeholder database IDs.
- Secrets are never committed. `.dev.vars` and `.env.*` are git-ignored.
- Backend secrets are never in `NEXT_PUBLIC_*`. The only public variable, `NEXT_PUBLIC_REGISTRATION_API_URL`, is a local URL, and production builds fail if it is set.

## 7. Security and abuse controls

| Threat | Control | Evidence |
|---|---|---|
| Automated submissions | Turnstile Siteverify, server-side; single-use; hostname, action and age (≤ 300 s + 30 s skew) checked; honeypot | `verification.test.ts`, `abuse.test.ts` |
| Replay or expiry | `timeout-or-duplicate` → 403; simulated replay rejected | Same |
| Provider outage | 5 s timeout, one retry with the same idempotency key, then 503 (fail closed) | Same |
| Flooding | Per-client limit (key = SHA-256 of IP, never raw) and an endpoint ceiling | `abuse.test.ts`; runtime smoke (429) |
| Cross-origin use | Origin allow-list; CORS only for listed origins | `abuse.test.ts`; runtime smoke |
| Oversized or malformed input | 8 KiB limit, strict keys, types and lengths, control characters rejected, UTF-8 strict | `api.test.ts` |
| SQL injection | Bound parameters only | `abuse.test.ts` |
| Information leakage | Generic errors; logs whitelisted to codes and references | `abuse.test.ts`, `config.test.ts` |
| Enumeration | Identical response for repeats | `duplicates.test.ts`, runtime smoke |

**Rate-limit caveats (reviewed in WP-07B):**
- **Approximate and distributed.** Counts are eventually consistent and kept **separately in each Cloudflare location**. Neither the per-client limit nor the endpoint ceiling is a guaranteed global maximum: requests spread across locations, or arriving while counts propagate, can exceed them.
- **Shared addresses.** Cloudflare advises against IP keys because many people can share one address (mobile carrier NAT is common in Nepal). The per-client limit (10 per minute per location) is therefore generous, and Turnstile remains the primary control. Staging measurements in WP-07C will check for false positives.
- **IPv6.** Clients are keyed by their /64 prefix, so rotating addresses inside one allocation doesn't bypass the limit (tested).
- **Privacy of the key.** The key is a SHA-256 digest of the address. This is **pseudonymisation, not anonymisation**: an IPv4 digest can be reversed by trying every address. The digest is used only as a transient rate-limit key; this service never stores or logs it. Cloudflare already processes the connecting IP to serve the request.
- A strict global limit would need Durable Objects (not proposed).
- The in-memory limiter only serves unit tests: it is per-isolate and **not** a production control.

## 8. Notifications

- A registration and its outbox row commit together, so delivery problems cannot lose a registration.
- **Immediate attempt:** `ctx.waitUntil` after the 202 response.
- **Cron Trigger (every 5 minutes):** retries due rows, then applies retention.
- **Claiming:** one atomic `UPDATE … RETURNING` with a claim ID and lease, so concurrent processors cannot send the same row (tested). Expired leases are reclaimed.
- **Backoff:** `base × 2^(attempt−1)`, capped, plus up to 20% jitter (60 s, 120 s, 240 s, … ≤ 1 h).
- **Failed state:** reached after `NOTIFY_MAX_ATTEMPTS`, or immediately for non-retryable errors. Recovery is in the runbook.
- **Delivery semantics: at least once, not exactly once.**
  - Leases protect against **concurrent processing** (two processors never send one row at the same time). They do not make external delivery exactly-once.
  - If the provider accepts a message and the Worker fails before recording it (tested), the row stays leased, is retried after the lease expires, and the recipient may receive a second copy.
  - The stable outbox ID is sent as the provider idempotency key. That suppresses the duplicate **only if** the chosen provider supports idempotency keys, and only within its deduplication window. Otherwise the residual risk is an occasional duplicate internal notification (no personal data beyond the minimal content).
- **Content:** reference, first name, business name, business type and time. **No** email address, phone number, free text or consent details (tested).
- **Provider:** simulated only; no email is ever sent. Choosing a real provider is a WP-07B decision.

## 9. Retention and deletion (provisional)

- **Purge:** the Cron job deletes registrations older than `RETENTION_REGISTRATION_DAYS` (cascading to consent and outbox), and sent outbox rows older than `RETENTION_NOTIFICATION_DAYS`.
- **Erasure:** `deleteRegistrationByEmail` removes a registration and everything linked to it (tested). The secured operational path for running it remotely is a WP-07B item (runbook §5).
- **Values are placeholders, not approved legal periods.**
- **Deleted from active records ≠ gone everywhere.** Purge and erasure remove rows from the live database immediately. Copies elsewhere expire on their own schedules:

| Location | What is there | When it goes |
|---|---|---|
| D1 live tables | Full registration | Immediately on purge or erasure |
| D1 Time Travel (point-in-time recovery) | Database history including deleted rows | After 7 days (Free) or 30 days (Paid); cannot be shortened |
| Notification inboxes | Reference, first name, business name and type | Only when someone deletes the emails; needs a mailbox retention rule |
| Email provider systems | Message logs and content | Provider's own retention (to be reviewed with the provider agreement) |
| Workers logs | No personal data by design (tested) | Cloudflare log retention |

- **No production retention period is approved.** The local and staging values are provisional test settings.

## 10. Privacy dependencies (unresolved; nothing here is a legal determination)

| Open decision | Effect on the service |
|---|---|
| Verified legal name, registered address, privacy contact | Privacy Notice, notification sender, erasure route |
| Final Privacy Notice and its version | `PRIVACY_NOTICE_VERSION` |
| Legal basis (Nepal; GDPR if applicable) | Whether the acknowledgement or consent wording changes (D36) |
| Approved consent wording | `CONSENT_WORDING_VERSION`; form copy |
| Retention periods (registrations, notifications, logs, backups) | `RETENTION_*`; log settings |
| Processor and email-provider agreements; cross-border transfer | Provider choice; D1 location hint |
| Whether 3.3.4 applies (is registration a commitment?) | Accessibility review |

Production refuses to process until `PRIVACY_DECISIONS_APPROVED=true` **and** a real provider is configured. Setting those needs product-owner and privacy approval.

## 11. Test evidence (WP-07A, executed)

| Suite | Result |
|---|---|
| Backend unit and contract tests (`pnpm --filter @briznex/registration test`) | **55/55 pass:** API contract, duplicates and concurrency, consent overwrite, verification (simulated and live adapter with mocked Siteverify), abuse, notifications (atomicity, retries, failure, repeat processing, concurrent claims, lease expiry), retention and erasure, configuration and isolation, form parity |
| Runtime smoke in workerd with local D1 (`pnpm test:runtime`) | **12/12 pass:** migrations apply and re-apply as a no-op; CORS; identical new and repeat responses; 8 concurrent duplicates; 400/403/413 paths; exactly 2 rows and no overwrite; outbox sent; Cron retry; 429 from the rate-limit binding; no personal data in runtime logs |
| Config isolation (`pnpm check:config`) | Pass; `--deploy staging` and `--deploy production` refuse placeholders |
| Website tests | 58/58 pass, including `registration-client.test.ts` |
| Browser integration (test form → local Worker) | See `13-wp05-wp06-report.md` WP-07A addendum |

**Pending, because they need real infrastructure (WP-07B/C):**
- real Turnstile widget and Siteverify
- the Rate Limiting service at the edge
- remote D1 migration
- Cron in Cloudflare
- a real email provider
- end-to-end staging run
- log redaction in Workers Logs
- 1 MiB-plus or slow-client behaviour at the edge

## 12. Cloudflare resources (WP-07B: staging prepared, nothing provisioned)

The current staging resource plan, protected-staging design and access instructions are in `17-wp07b-staging-preparation.md`. It supersedes this table for staging: staging uses Access-protected `workers.dev` URLs and a private registration Worker, not `staging.briznex.com` routes.

| Resource | Staging | Production | Notes |
|---|---|---|---|
| Worker script | `briznex-registration` (env staging) | `briznex-registration` (env production) | Routes `staging.briznex.com/api/v1/early-access/*`, `briznex.com/api/v1/early-access/*`; `workers_dev` off. Needs the zone on Cloudflare (WP-09 DNS) |
| D1 database | `briznex-registration-staging` | `briznex-registration-production` | Replace placeholder IDs; apply migration 0001 |
| Rate Limiting bindings | Namespaces 1101, 1102 | 1201, 1202 | Configured in `wrangler.jsonc` |
| Cron Trigger | `*/5 * * * *` | `*/5 * * * *` | 2 of the free plan's 5 per account |
| Turnstile widget | Hostname staging.briznex.com, action `early_access` | briznex.com | Secret via `wrangler secret put`; site key into the website build |
| Secrets | `TURNSTILE_SECRET_KEY` | `TURNSTILE_SECRET_KEY` (+ provider key) | — |
| Email provider | Selected and approved separately | Same | Not a Cloudflare resource; agreement needed |
| Access | Named members with 2FA; scoped API token for CI | Same | — |

## 13. Estimated Cloudflare costs

**Sources:** official documentation (cloudflare/cloudflare-docs, production branch, read 2026-12-07):
- Workers pricing and limits
- D1 pricing
- Turnstile plans
- the Rate Limiting binding page

**Assumed usage:** up to 5,000 registration requests a month, plus 8,640 Cron runs a month per environment. Each registration writes about 15 rows including index entries (estimate, not measured).

| Item | Free plan allowance | Expected use | Cost |
|---|---|---|---|
| Workers requests | 100,000/day | < 500/day | $0 |
| Workers CPU | 10 ms per invocation | Not measured at the edge. Handler work is small, but JSON parsing, SHA-256 and D1 calls run per request | $0 if within 10 ms. Otherwise Workers Paid $5/month (10M requests, 30M CPU-ms included) |
| Cron Triggers | 5 per account | 2 | $0 |
| D1 rows written | 100,000/day | ≈ 75,000/month | $0 |
| D1 rows read | 5 million/day | Small (indexed claims) | $0 |
| D1 storage | 5 GB total | < 50 MB | $0 |
| D1 databases | 10 | 2 | $0 |
| Turnstile | Free plan: unlimited challenges, 20 widgets | 2 widgets | $0 |
| Rate Limiting binding | No separate charge listed on the pages reviewed | 2 per environment | Confirm in WP-07B |
| Email provider | — | ≤ a few thousand messages/month | Unknown until selected |

**Expected total:** $0 a month on Workers Free. If edge CPU exceeds 10 ms, Workers Paid costs $5 a month. Any paid plan needs your approval.

## 14. Proposed WP-07C staging acceptance criteria

1. **Configuration:**
   - staging resources created from §12
   - `check:config --deploy staging` passes
   - migration applied
   - no production resource referenced
2. **Turnstile:**
   - real widget renders on the staging test form
   - invisible or managed mode meets WCAG 2.2 AA (manual check)
   - tokens verified server-side
   - wrong hostname and action rejected
   - expired and replayed tokens rejected
3. **End-to-end:** with synthetic data on staging:
   - new → 202 and stored
   - repeat → identical 202 and no change
   - validation errors shown
   - 429 observed under load
   - closed state verified with `REGISTRATION_OPEN=false`
4. **Notifications:** with the approved provider in a test mode, or a test recipient:
   - delivery succeeds
   - forced failure retries, then fails
   - recovery procedure works
   - message content is minimal
5. **Observability:** Workers logs show no personal data; alerts are defined for `notification_failed` and `config_invalid`.
6. **Privacy:** notice and consent versions set; retention values approved, or explicitly provisional for staging.
7. **Cleanup and accessibility:**
   - staging data purge verified
   - erasure procedure verified
   - WP-08 accessibility items for the form completed (doc 14)
8. **Production:** stays closed. Opening needs separate technical, privacy and product-owner approval.

---
status: WP-07A; remote procedures are drafts until WP-07B
version: 1.0
owner: Engineering / Operations
last_reviewed: 2026-12-07
---

# Registration service runbook

Run every command from the repository root unless a step says otherwise. Use the toolchain pinned in `.nvmrc` and `package.json`.

**Remote commands are drafts:** nothing remote exists yet. Provisioning needs confirmed company account access (doc 17 §3); deployment needs separate authorisation.

## 1. Local development

1. Install dependencies:
   ```bash
   pnpm install --frozen-lockfile
   ```
2. Apply the migrations to the local D1 database (stored in `apps/registration/.wrangler/`, which is git-ignored):
   ```bash
   pnpm --filter @briznex/registration db:migrate:local
   ```
3. Start the Worker on http://localhost:8787 (simulated Turnstile, simulated notifications):
   ```bash
   pnpm --filter @briznex/registration dev
   ```
4. Build the website with the local endpoint, so the test form can call it (development and staging builds only; a production build fails if this variable is set):
   ```bash
   NEXT_PUBLIC_REGISTRATION_API_URL=http://localhost:8787/api/v1/early-access/registrations NEXT_PUBLIC_SITE_ENV=staging NEXT_PUBLIC_SITE_URL=https://staging.briznex.com pnpm build
   ```
5. Serve `apps/web/out` at http://localhost:4191 and open `/early-access/test-form`. Use **synthetic data only**.

**Simulated tokens:** `sim-pass:<unique>` passes once, `sim-fail` is invalid, `sim-expired` is expired, and `sim-unavailable` simulates an outage.

**Simulating notification failure:** start the Worker with this flag:
```bash
pnpm --filter @briznex/registration exec wrangler dev --env local --port 8787 --var NOTIFY_SIMULATE_FAILURE:always
```

**Inspecting the local database:**
```bash
pnpm --filter @briznex/registration exec wrangler d1 execute DB --env local --local --command "SELECT status, attempts, last_error FROM notification_outbox"
```

**Running every check:**
```bash
pnpm test
```
```bash
pnpm test:runtime
```
```bash
pnpm check:config
```

## 2. Migrations

Migrations are forward-only SQL files in `apps/registration/migrations/`, applied in order and tracked in `d1_migrations`.

1. Add a new numbered file. Never edit an applied migration.
2. Run `pnpm test`: the test adapter applies every migration to a fresh database.
3. Run `pnpm test:runtime`: it applies them to local D1 in workerd.
4. **Staging (WP-07B, draft):**
   ```bash
   pnpm --filter @briznex/registration exec wrangler d1 migrations apply DB --env staging --remote
   ```
5. **Production (WP-07B, draft):** only after staging verification:
   ```bash
   pnpm --filter @briznex/registration exec wrangler d1 migrations apply DB --env production --remote
   ```

**Rollback:**
- Write a new forward migration that reverses the change.
- For data loss or corruption, use D1 Time Travel (point-in-time restore: 30 days on Workers Paid, 7 days on Free). Restore to a time before the faulty migration, then redeploy the previous Worker version.
- Record the restore timestamp and the bookmark Wrangler returns.

## 3. Deployment and rollback (drafts; staging deployment needs separate authorisation)

Provisioning and the protected staging procedure are in `17-wp07b-staging-preparation.md` §5 and §12. Staging deploys two Workers: `briznex-registration-staging` (`--env staging`), then `briznex-web-staging`, which is deployed from `apps/registration` with `pnpm exec wrangler deploy -c ../web/wrangler.staging.json`. Create the Access application **before** deploying the website Worker.


1. Run `pnpm --filter @briznex/registration exec node scripts/check-config.ts --deploy staging`. It must pass, so there are no placeholder IDs.
2. Run:
   ```bash
   pnpm --filter @briznex/registration exec wrangler deploy --env staging
   ```
3. Smoke-test staging with synthetic data (acceptance criteria in doc 15 §14).
4. **Code rollback:**
   ```bash
   pnpm --filter @briznex/registration exec wrangler rollback --env <env>
   ```
   This returns to the previous version. Schema changes need §2.
5. **Emergency stop:** set `REGISTRATION_OPEN` to `false` and redeploy. The endpoint then returns 403 `registration_closed` before reading anything. The website stays closed independently (its own guard).

## 4. Notification recovery

**List failed notifications:**
```sql
SELECT id, registration_id, attempts, last_error, updated_at FROM notification_outbox WHERE status = 'failed';
```
**List stuck notifications** (lease far in the past):
```sql
SELECT id, status, lease_until FROM notification_outbox WHERE status = 'processing' AND lease_until < datetime('now', '-1 hour');
```

**Recovery steps:**
1. Fix the cause (provider credentials, outage), then re-queue:
   ```sql
   UPDATE notification_outbox SET status = 'pending', attempts = 0, next_attempt_at = strftime('%Y-%m-%dT%H:%M:%fZ','now'), last_error = NULL WHERE status = 'failed';
   ```
2. The next Cron run (≤ 5 minutes) sends them. The provider receives the same idempotency key.
3. **If delivery can't be restored:** a person with approved access reads the reference, first name, business name and business type from D1 and handles them manually. Do not copy phone numbers or free text into email.

**Alert thresholds** (to configure in WP-07C):
- any `notification_failed` log event
- any `config_invalid`
- 5xx responses above 2% over 15 minutes

## 5. Erasure and access requests (procedure pending the privacy review)

1. Verify the requester controls the email address. This uses the approved privacy contact route, which doesn't exist yet.
2. Erase with `deleteRegistrationByEmail` (`apps/registration/src/retention.ts`).
   - It removes the registration, its consent events and its outbox row.
   - A secured remote operation (an authenticated admin task or a reviewed one-off script) is a WP-07B deliverable.
   - Do not run ad-hoc SQL built from user input.
3. Copies outside D1 must also be handled, under the retention decision:
   - provider mailboxes
   - Workers logs (no personal data by design)
   - Time Travel history (expires after 7 or 30 days)
4. Record the request date, completion date and operator. Do not record the email address in the ticket.

## 6. Incident checklist

1. **Suspected data exposure:**
   - Set `REGISTRATION_OPEN=false` and redeploy.
   - Rotate `TURNSTILE_SECRET_KEY` and the provider key.
   - Preserve logs.
   - Inform the product owner and the privacy contact.
2. **Spam wave:**
   - Check Turnstile analytics.
   - Lower the `CLIENT_RATE_LIMITER` limit.
   - Consider a WAF rate-limiting rule.
   - Purge spam rows after review (registration retention policy).
3. **Database errors** (503 `temporarily_unavailable`):
   - Check the D1 status page and the `registration_store_failed` logs.
   - Visitors keep their entered details in the form and can retry.

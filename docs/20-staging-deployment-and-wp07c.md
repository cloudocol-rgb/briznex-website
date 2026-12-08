---
status: Prepared and locally verified. NOT deployed: this environment cannot reach Cloudflare
version: 1.0
owner: Engineering / product owner (operator)
approval_gate: Protected staging deployment (authorised); WP-07C acceptance
last_reviewed: 2026-12-08
---

# Protected staging deployment and WP-07C acceptance

> **Since D178 (2026-12-08):** staging is a public, static preview with no sign-in and no API forwarding ([doc 21](21-github-actions-staging.md), ADR-024). The Access and Basic-auth notes below are historical. The backend procedures (§4.2, §4.5) stay valid for later backend testing.
>
> **Since D171 (2026-12-08):** staging uses HTTP Basic authentication in the gateway, not Cloudflare Access. Every Access step below (§4.4, the bootstrap path, `STAGING_ACCESS_COOKIE` in §5.1) is superseded by [doc 21](21-github-actions-staging.md) §2–5 and ADR-023.
>
> **Primary route since D166:** run §4 through the manual GitHub Actions workflows in [doc 21](21-github-actions-staging.md). The commands below remain the manual fallback and the reference for what the workflows do; §5 (hosted acceptance) and §6 (recovery) apply to both.

## 1. Status

**Nothing was created or deployed in Cloudflare by this work.** The session that prepared this document has no Cloudflare credentials, and its network proxy blocks:
- `api.cloudflare.com`
- `dash.cloudflare.com`
- `*.workers.dev`
- `challenges.cloudflare.com`

That was checked again on 2026-12-08. Account ownership, plan and authentication haven't been confirmed to this session. **No resource is reported as created, and no hosted result is claimed.**

The product owner runs §4 on their own computer. Every command is exact for this repository (branch `feat/briznex-deployment-readiness`).

## 2. Repository changes for staging (this round)

| Change | Why |
|---|---|
| Staging origin and Turnstile hostname set to `briznex-web-staging.cloudocol-4b6.workers.dev` (subdomain supplied by the product owner) | Ties the registration Worker to the protected website only |
| Staging `REGISTRATION_OPEN=true` (production stays `false`, enforced by `check-config`) | WP-07C needs to accept synthetic registrations behind Access |
| `TurnstileWidget` in the staging test form, rendered only when a non-production build sets `NEXT_PUBLIC_TURNSTILE_SITE_KEY`. Action `early_access`; tokens are single use and the widget resets after each submission | Real Turnstile in staging |
| Non-production CSP allows `https://challenges.cloudflare.com` in `script-src` and `frame-src` | Cloudflare's documented Turnstile CSP. **Production is unchanged**; its build and release fail on any Turnstile key, CSP allowance or script reference |
| Gateway adds `nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, `noindex` and `no-store` to **every** response. Its own 403 and 503 responses carry `default-src 'none'` | Security headers on Worker-generated, API, error and 404 responses even if the asset layer doesn't apply `_headers` through the binding (verify at the edge, §5) |
| `qa/staging-check.mjs` | Hosted checks the operator runs (§5) |

**Local evidence** (Chromium, `wrangler dev`):

| Check | Result |
|---|---|
| Fail-closed bootstrap gateway (Access team and AUD unset) | Every path, including assets, the test form, `/design-system`, the API and `robots.txt`, returns 503 "Staging is not configured" with `default-src 'none'`, `nosniff`, `DENY` and `noindex`. No content. `qa/staging-check.mjs`: 9/9 unauthenticated checks pass |
| Turnstile wiring (stand-in script served from the Turnstile origin; the real one can't load here) and the real local registration Worker | Widget rendered with the site key and `early_access`. Registration accepted ("You're registered."), widget reset, a duplicate with a changed name got the identical confirmation. D1 holds 1 row with the original name; outbox `sent`. **0 CSP violations** |
| Production isolation | Builds and releases with a Turnstile key are refused. Production `_headers` and the export contain no Turnstile reference. The release dry-run is unchanged |
| Tests | Website 86/86, registration 60/60 |

## 3. Resource inventory (to be verified by the operator)

| Name | Type | State known to this repository | Verified in Cloudflare? |
|---|---|---|---|
| `briznex-leads-staging` | D1 | `database_id` placeholder | **No** |
| `briznex-turnstile-staging` | Turnstile widget | Site key not configured | **No** |
| Briznex staging | Access application and policy | Team domain and AUD placeholders | **No** |
| `briznex-registration-staging` | Worker (no public URL) | Config ready; `secrets.required` = `TURNSTILE_SECRET_KEY` | **No** |
| `briznex-web-staging` | Worker (gateway plus assets, `workers.dev` behind Access) | Config ready; fails closed until Access is configured | **No** |
| `briznex-website` | Existing production Worker | **Not touched** | — |

## 4. Exact procedure (operator's computer)

**Prerequisites:**
- Node 24.23.0 and pnpm 12.25.1.
- A company-controlled Cloudflare account on the **Free** plan, with two-factor authentication for every member.
- Never paste secrets into chat, commits, tickets or screenshots.

### 4.1 Prepare and authenticate
Fetch the branch, check out the baseline and install:
```bash
git fetch origin feat/briznex-deployment-readiness
```
```bash
git checkout feat/briznex-deployment-readiness
```
```bash
pnpm install --frozen-lockfile
```
Sign in to Wrangler (opens a browser; the session stays on your computer), then confirm the company account:
```bash
pnpm --filter @briznex/registration exec wrangler login
```
```bash
pnpm --filter @briznex/registration exec wrangler whoami
```
Check what already exists. **Stop** if any of these already exists unexpectedly:
```bash
pnpm --filter @briznex/registration exec wrangler d1 list
```
```bash
pnpm --filter @briznex/registration exec wrangler deployments list --name briznex-registration-staging
```
```bash
pnpm --filter @briznex/registration exec wrangler deployments list --name briznex-web-staging
```
In the dashboard, also confirm Turnstile has no `briznex-turnstile-staging` widget, and that Zero Trust → Access has no "Briznex staging" application.

### 4.2 Database: `briznex-leads-staging`
Create it with no jurisdiction (the staging choice doesn't decide production, doc 17 §6):
```bash
pnpm --filter @briznex/registration exec wrangler d1 create briznex-leads-staging --location apac
```
Copy the returned `database_id` into `apps/registration/wrangler.jsonc` → `env.staging.d1_databases[0].database_id`. Then confirm the target identity before migrating:
```bash
pnpm --filter @briznex/registration exec wrangler d1 info briznex-leads-staging
```
List pending migrations, apply them, and check the schema:
```bash
pnpm --filter @briznex/registration exec wrangler d1 migrations list DB --env staging --remote
```
```bash
pnpm --filter @briznex/registration exec wrangler d1 migrations apply DB --env staging --remote
```
```bash
pnpm --filter @briznex/registration exec wrangler d1 execute DB --env staging --remote --command "SELECT type, name FROM sqlite_master ORDER BY type, name"
```
Run the synthetic constraint checks. The second command is **expected to fail** with a UNIQUE constraint error, and the third should return 0:
```bash
pnpm --filter @briznex/registration exec wrangler d1 execute DB --env staging --remote --file scripts/staging-constraint-check.sql
```
```bash
pnpm --filter @briznex/registration exec wrangler d1 execute DB --env staging --remote --file scripts/staging-unique-violation.sql
```
```bash
pnpm --filter @briznex/registration exec wrangler d1 execute DB --env staging --remote --command "SELECT count(*) AS n FROM registrations"
```

### 4.3 Turnstile: `briznex-turnstile-staging` (dashboard)
1. Turnstile → Add widget:
   - name `briznex-turnstile-staging`
   - hostname `briznex-web-staging.cloudocol-4b6.workers.dev`
   - mode **Managed**
2. Record the **site key**, which is public.
3. Leave the **secret key** in the dashboard until §4.5.

### 4.4 Access: "Briznex staging" (dashboard, before any website content)
1. Zero Trust → Settings: confirm the **Free** plan and note the team domain, `https://<team>.cloudflareaccess.com`.
2. Access → Applications → Add → **Self-hosted**:
   - name: Briznex staging
   - domain: `briznex-web-staging.cloudocol-4b6.workers.dev`
   - session: 8 hours
3. Add one policy:
   - action: Allow
   - include: **Emails**, listing the approved testers
   - require: One-time PIN (or the company identity provider)
4. No bypass rules and no service tokens. **Don't** use "Protect all Workers".
5. Copy the **AUD tag**. Put it and the team domain into `apps/web/wrangler.staging.json` (`ACCESS_AUD`, `ACCESS_TEAM_DOMAIN`). These are identifiers, not secrets.

**If the dashboard refuses the hostname before the Worker exists**, use the fail-closed bootstrap:
- run §4.5, then §4.6 **without** filling in the AUD and team domain, so every request gets the generic 503 and no content
- then enable Access on the Worker (Workers & Pages → `briznex-web-staging` → Settings → Domains & Routes → Cloudflare Access, production and previews)
- copy the AUD and continue with §4.6 again

### 4.5 Registration Worker (no public URL)
1. Confirm the configuration is deploy-ready:
   ```bash
   pnpm --filter @briznex/registration exec node scripts/check-config.ts --deploy staging
   ```
2. Create a temporary secrets file **outside the repository**, for example `~/briznex-staging-secrets.json`, containing `{"TURNSTILE_SECRET_KEY": "<paste from the Turnstile dashboard>"}`. Never commit it.
3. Deploy. The secret is uploaded together with this first version, and the deployment activates the 5-minute Cron Trigger in staging:
   ```bash
   pnpm --filter @briznex/registration exec wrangler deploy --env staging --secrets-file ~/briznex-staging-secrets.json
   ```
4. Delete the temporary file:
   ```bash
   rm ~/briznex-staging-secrets.json
   ```
5. Check that the Worker is unreachable directly. This must fail: no `workers.dev`, preview or version URL.
   ```bash
   curl -sS -o /dev/null -w "%{http_code}\n" https://briznex-registration-staging.cloudocol-4b6.workers.dev/
   ```

### 4.6 Website Worker
1. Build the staging export:
   ```bash
   NEXT_PUBLIC_SITE_ENV=staging NEXT_PUBLIC_SITE_URL=https://briznex-web-staging.cloudocol-4b6.workers.dev NEXT_PUBLIC_REGISTRATION_API_URL=/api/v1/early-access/registrations NEXT_PUBLIC_TURNSTILE_SITE_KEY=<site key> pnpm build
   ```
2. Deploy the gateway and assets:
   ```bash
   cd apps/web && ./node_modules/.bin/wrangler deploy -c wrangler.staging.json
   ```
3. Before signing in, check that every path is denied or redirected to the Access login:
   ```bash
   node qa/staging-check.mjs
   ```

### 4.7 Never during staging
- `pnpm release:production`
- anything against `briznex-website`
- DNS changes
- enabling Workers Builds for the staging Workers
- populating `release/production-release.json`

## 5. Hosted acceptance (WP-07C and WP-08 hosted)

### 5.1 Automated hosted checks
Copy the `CF_Authorization` cookie from your own signed-in browser (DevTools → Application → Cookies). It is never printed or stored. Then run:
```bash
STAGING_ACCESS_COOKIE=<value> node qa/staging-check.mjs
```
This checks:
- the pages, plus CSP (hashes, Turnstile allowed, no `unsafe-inline`), `noindex`, `nosniff` and frame protection
- compression, static assets and fonts
- the 404 status, the trailing-slash redirect, and `robots.txt` without a sitemap
- API probes, all rejected before storage: foreign Origin 403, invalid input 400, invalid Turnstile token 403
- the rate limit (429 expected within 14 rapid requests; approximate, per location)

### 5.2 Manual browser checks (synthetic data, e.g. `synthetic.tester+1@example.invalid`)

| # | Test | Expected | D1 check |
|---|---|---|---|
| 1 | Valid registration with a real Turnstile solve | "You're registered.", focus on the heading | `SELECT full_name, marketing_consent FROM registrations` (1 row) |
| 2 | Repeat with changed name and marketing unticked | Identical confirmation | Row unchanged; `consent_events` unchanged |
| 3 | Same email from two tabs at once | Both confirmed | Still 1 row |
| 4 | Invalid inputs (empty, bad email, long name) | Error summary, focus, messages | No row |
| 5 | Turnstile expired (wait more than 5 minutes after solving) | "We couldn't confirm this registration came from a person…" | No row |
| 6 | Marketing ticked on a new email | Confirmed | `marketing_opt_in` consent event |
| 7 | Outbox and Cron | `notification_outbox.status = 'sent'` (simulated sink); `wrangler tail briznex-registration-staging` shows `outbox_processed` every 5 minutes | — |
| 8 | Logs contain no personal data | `wrangler tail briznex-registration-staging --format json` during tests 1–6 shows only event names and references | — |
| 9 | Erasure of synthetic data | Run the SQL below | `consent_events` and `notification_outbox` rows also gone (cascade) |
| 10 | CPU time | Dashboard → Workers → each staging Worker → Metrics → CPU time (p50/p99), or `cpuTime` in tail events. Record against the 10 ms Free-plan limit | — |
| 11 | Consumption | Dashboard → Workers requests and D1 rows read, written and stored, for the test window | — |

**Erasure SQL for test 9:**
```bash
pnpm --filter @briznex/registration exec wrangler d1 execute DB --env staging --remote --command "DELETE FROM registrations WHERE email_normalised LIKE '%@example.invalid'"
```

**Not testable at the edge by design:**
- **Forced notification failures:** failure injection is refused outside local development.
- **Database outages:** can't be induced safely.

Both are covered by local tests (doc 15 §11). Retries are observable only if a real provider fails.

### 5.3 Accessibility and browsers (manual)

| Tool | Procedure |
|---|---|
| NVDA with Firefox (Windows) | Browse every page by headings (H), landmarks (D) and links. Submit the test form empty: the error summary is announced and focused. Submit valid data: "Registering…" is announced, then the confirmation heading. Check the mobile menu name and expanded state |
| VoiceOver with Safari (macOS, iOS) | Same steps with the rotor; on iOS use 200% text and landscape |
| TalkBack with Chrome (Android) | Same steps with swipe navigation |
| Keyboard only (Firefox, Safari) | Tab through each page; the focus ring is visible and never hidden under the header; Escape closes the menu |
| Windows High Contrast | Boundaries, focus ring and checkbox states stay visible |
| Turnstile widget | Keyboard and screen-reader operation of the challenge, and its accessible name |

Record results in `14-wcag-evidence-register.md` and change categories only with evidence.

## 6. Recovery and rollback

| Situation | Action |
|---|---|
| Content visible without signing in | Immediately: Workers & Pages → `briznex-web-staging` → Settings → Domains & Routes → **disable `workers.dev`**. Then fix Access and redeploy |
| Registration Worker reachable directly | Disable its `workers.dev` and preview URLs in the dashboard; confirm `workers_dev` and `preview_urls` are false |
| Bad deployment | `wrangler rollback` for the affected Worker (`--env staging` for registration; `-c wrangler.staging.json` for the website) |
| Leaked Turnstile secret | Rotate it in the Turnstile dashboard; redeploy with a new temporary secrets file |
| Synthetic data cleanup | Erasure SQL (§5.2 test 9); D1 Time Travel keeps 7 days on the Free plan |
| Tear down staging | `wrangler delete` for both staging Workers; delete the D1 database, the Turnstile widget and the Access application in the dashboard. **Never** touch `briznex-website` |

## 7. Results to report back

For each step, record:
- the date and operator
- the command output (identifiers only): database ID, Worker deployment IDs
- the `qa/staging-check.mjs` table
- the manual test table
- CPU p50/p99 and consumption figures

Only these records count as hosted verification.

## 8. WP-07C hosted evidence (2026-12-08)

### 8.1 Hosted run at 15caa40 (password-protected staging, GitHub Actions)
- **Result: 64 passed, 1 failed.** These passed:
  - authentication and isolation
  - security headers, routing and compression
  - API validation, including an invalid Turnstile token rejected with 403
- **Failed:** "rate limit returns 429 within 14 rapid requests". Statuses: `400 ×14`.

### 8.2 Root-cause analysis
| Question | Finding |
|---|---|
| Do the 400s hide a rate-limit decision? | **No.** `handler.ts` calls the endpoint and client limiters **before** reading or validating the body, so a 400 means `limit()` returned `success: true`. A new unit test pins this order ("the client limit is checked before the body is read, so invalid requests count too") |
| Are the bindings, namespaces and thresholds right? | **Yes**, as committed and as the dry run showed: `CLIENT_RATE_LIMITER` 10/60 s on namespace 1101, `ENDPOINT_RATE_LIMITER` 200/60 s on 1102, staging only. Production namespaces are separate (`check-config`). They aren't visible in the Cloudflare dashboard, per Cloudflare's documentation, so the deployed values were checked from configuration only |
| Did forwarding through the gateway change the client key? | **No evidence of that.** Service bindings pass the same `Request` object through. The gateway removed only `Authorization` and `Cookie`, so `CF-Connecting-IP` was kept. If it had been lost, every request would have shared the key `unknown`, which limits **more**, not less. So client identification can't explain 16 allowed requests: 2 earlier probes plus 14 |
| What does Cloudflare document? | "Rate limits are approximate and apply separately in each Cloudflare location. Requests can exceed your configured limit while counts update in the background." Also: "a burst of requests can result in more than [limit] calls to `limit()` returning `success: true`". For a strict limit, Cloudflare recommends Durable Objects |
| Classification | The hosted test was **over-deterministic**: it required a 429 within a back-to-back burst, which the platform doesn't guarantee. There's no evidence of an implementation defect, but **no hosted evidence that the limit works either**. The issue therefore stays **open (R-57)** |

### 8.3 Corrective work (kept, not yet run against the hosted Worker)
- **Paced probe:** `apps/web/scripts/staging/rate-limit-probe.ts`, with 6 tests.
  - It waits for a fresh window, then sends invalid synthetic requests 1 second apart, at most 30 of them.
  - It accepts only the registration Worker's own 429: JSON `rate_limited`, `Retry-After: 60`, `nosniff` and `no-store`. A plain-text 429 from another layer doesn't count.
  - Any 2xx or unexpected status fails it.
- **Local evidence (real Workers runtime, gateway → service binding → registration Worker):** 10 requests were allowed, and the 11th got a 429 with the right body and headers. The database held **0 registrations** afterwards.
- **Not run hosted:** since D178 the public preview forwards no API requests. Closing R-57 needs a separately approved, protected route to the registration Worker; then run the probe. If it still never limits, decide on a Durable Object counter.
- **Unchanged backend tests:** the registration unit tests (`abuse.test.ts`), the runtime smoke test (rate limit 429) and `check-config` all remain and pass.


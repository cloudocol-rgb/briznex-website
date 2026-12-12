---
status: WP-07B staging prepared in the repository; no remote resource created
version: 1.0
owner: Engineering
approval_gate: Staging deployment authorisation (separate)
last_reviewed: 2026-12-07
---

# WP-07B: protected staging preparation

## 1. Summary

| Item | Status |
|---|---|
| Cloudflare account verification | **Not possible from this environment** (§3) |
| Remote resources (D1, Turnstile, Access, Workers) | **None created.** Nothing was provisioned, deployed or exposed |
| Staging configuration in the repository | **Prepared:** registration Worker env `staging`, website gateway Worker, placeholders that fail closed |
| Backend refinements | **Done and tested** (§9) |
| Production | Untouched. No production resource, secret or database ID configured; production deploy refused by `check-config` |

## 2. Pre-implementation verification (executed)

| Check | Result |
|---|---|
| Repository, branch | `cloudocol-rgb/briznex-website`, `claude/affectionate-brown-ko18b1` |
| `0d86120` in local and remote history | Yes |
| `main` | Unchanged at `8e50185` |
| Working tree before changes | Clean |
| Quality gates at baseline | Passed in WP-07A; re-run after every change below |
| Official documentation | Read from the Cloudflare documentation source (`cloudflare/cloudflare-docs`, production branch). The proxy blocks `developers.cloudflare.com`. Pages: D1 data location, Time Travel, pricing, limits; Workers pricing, limits, secrets, `workers.dev`, static-assets billing, service bindings, Wrangler configuration; Cloudflare Access for Workers, Access JWT validation, Zero Trust limits; Turnstile server-side validation, testing, plans; Email Service pricing and limits; Rate Limiting binding |

## 3. Cloudflare account access: not available

**Findings:**
- This session has **no Cloudflare credentials**: no `CLOUDFLARE_*` variables and no Wrangler login.
- The network policy **blocks `api.cloudflare.com` and `dash.cloudflare.com`**: the connection is refused at the proxy.
- No one has confirmed which Cloudflare account is company-controlled.

So account identity, ownership, subscription and existing resources **could not be checked**, and no resource was created.

### How the product owner can establish access securely

Don't send passwords, API tokens or account recovery codes in the conversation.

1. **Confirm the account.** Use a Cloudflare account owned by Cloudocol Technologies:
   - the login is a company or role address (not a personal one)
   - two-factor authentication is on for every member
   - at least two company administrators have access

   Record the account ID. It is not secret, and it's needed in `wrangler.jsonc` only if several accounts exist.
2. **Create a scoped, short-lived API token** (dashboard → My Profile → API Tokens → Create Token → Custom):

   | Permission | Level | Why |
   |---|---|---|
   | Account · D1 | Edit | Create `briznex-leads-staging`, apply migrations |
   | Account · Turnstile | Edit | Create `briznex-turnstile-staging` |
   | Account · Access: Apps and Policies | Edit | Create the staging Access application and policy |
   | Account · Workers Scripts | **Read** | List existing Workers to avoid clashes. Read only, so the token **cannot deploy** |
   | Account · Account Settings | Read | `wrangler whoami`, `workers.dev` subdomain |

   - **Account resources:** only the Cloudflare account confirmed in step 1. **Zone resources:** none.
   - **TTL:** 7 days. Optionally restrict client IP addresses.
3. **Give the token to this environment, not the chat.** Choose one:
   - **(a)** Open the cloud environment settings (environment menu → Edit) and add the token as a **network secret** for host `api.cloudflare.com` (Authorization: Bearer). Saving it also allows that host.
   - **(b)** Ask me to request it: a secure form appears, and the value never enters the conversation.
   - **(c)** Run the commands in §5 yourself, on your own computer, after `npx wrangler login`.
4. **Zero Trust (for Access):** in the dashboard, open Zero Trust, choose a team name and select the **Free** plan. Cloudflare may ask for a payment method even for Free: **do not select a paid plan**.
5. Tell me which option you chose. I then run §5, checking that each resource doesn't already exist before creating it.

## 4. Staging resource inventory

| Proposed name | Type | Status | Defined in | Notes |
|---|---|---|---|---|
| `briznex-web-staging` | Worker: static assets plus gateway | **Prepared, not created** | `apps/web/wrangler.staging.json`, `apps/web/worker/` | `workers.dev` URL only, protected by Access; preview URLs off; runs before every asset |
| `briznex-registration-staging` | Worker: registration API | **Prepared, not created** | `apps/registration/wrangler.jsonc` env `staging` | **No public URL** (`workers_dev` false, `preview_urls` false, no routes); reachable only through the gateway's service binding |
| `briznex-leads-staging` | D1 database | **Not created** | `wrangler.jsonc` (`database_id` placeholder) | Location hint `apac` proposed; no jurisdiction (§6) |
| `briznex-turnstile-staging` | Turnstile widget | **Not created** | — | Managed mode; hostname `briznex-web-staging.<subdomain>.workers.dev`; action `early_access` |
| Access application "Briznex staging" | Zero Trust Access app and policy | **Not created** | Policy in §7 | Must exist **before** the first deployment |
| Rate-limit namespaces 1101 / 1102 | Workers binding definitions | Prepared | `wrangler.jsonc` | Created by deployment, not separately |
| Cron `*/5 * * * *` | Trigger | Prepared, **inactive** | `wrangler.jsonc` | Activates only with a deployment |

**Not prepared (not authorised):** production Workers, databases, widgets, Access applications, DNS, routes on briznex.com, and email.

## 5. Provisioning commands (to run once access exists; staging only)

Run from `apps/registration`. Every command is read-only or creates exactly one named staging resource. **None deploys a Worker.**

1. Check the identity:
   ```bash
   pnpm exec wrangler whoami
   ```
   Expect the confirmed company account.
2. Check what already exists:
   ```bash
   pnpm exec wrangler d1 list --json
   ```
   ```bash
   pnpm exec wrangler deployments list --name briznex-registration-staging
   ```
   ```bash
   pnpm exec wrangler deployments list --name briznex-web-staging
   ```
   Stop if `briznex-leads-staging` or either Worker already exists. The deployments commands fail harmlessly when the Worker doesn't exist.
3. Create the database (staging only):
   ```bash
   pnpm exec wrangler d1 create briznex-leads-staging --location apac
   ```
4. Put the returned `database_id` into `env.staging.d1_databases[0].database_id`, and confirm the target:
   ```bash
   pnpm exec wrangler d1 info briznex-leads-staging
   ```
5. Check pending migrations, then apply them:
   ```bash
   pnpm exec wrangler d1 migrations list DB --env staging --remote
   ```
   ```bash
   pnpm exec wrangler d1 migrations apply DB --env staging --remote
   ```
6. Verify the schema (read-only):
   ```bash
   pnpm exec wrangler d1 execute DB --env staging --remote --command "SELECT name, type FROM sqlite_master ORDER BY name"
   ```
   ```bash
   pnpm exec wrangler d1 execute DB --env staging --remote --command "SELECT * FROM d1_migrations"
   ```
   Expect `registrations`, `consent_events`, `notification_outbox`, the 3 named indexes (`registrations_created_at`, `consent_events_registration`, `notification_outbox_due`) and the UNIQUE autoindexes, and migration `0001_initial.sql`.
7. Constraint check with synthetic data, then remove it:
   ```bash
   pnpm exec wrangler d1 execute DB --env staging --remote --file scripts/staging-constraint-check.sql
   ```
   Expected: `registrations_for_email = 1`, `stored_name = "Synthetic Check"` (the overwrite attempt was ignored), `consent_rows = 1`, `outbox_rows = 1`, then `0, 0, 0` remaining (deletion cascades).

   **7b.** Show that the database itself rejects a plain duplicate. This command is **expected to fail** with `UNIQUE constraint failed: registrations.email_normalised` and to insert nothing:
   ```bash
   pnpm exec wrangler d1 execute DB --env staging --remote --file scripts/staging-unique-violation.sql
   ```
   Then confirm the database is empty again:
   ```bash
   pnpm exec wrangler d1 execute DB --env staging --remote --command "SELECT count(*) AS n FROM registrations"
   ```
   Both scripts were verified against local D1 on 2026-12-07 with exactly these results.
8. **Turnstile:** dashboard → Turnstile → Add widget:
   - name `briznex-turnstile-staging`
   - hostname `briznex-web-staging.<subdomain>.workers.dev`
   - mode Managed

   The site key is public. **Leave the secret key in the dashboard** until the deployment step (§12); don't copy it anywhere.
9. **Access:** Zero Trust → Access → Applications → Add → Self-hosted:
   - domain `briznex-web-staging.<subdomain>.workers.dev`
   - policy per §7

   Copy the **Application Audience (AUD) tag** and the team domain into `apps/web/wrangler.staging.json`. These are identifiers, not secrets.
10. Replace the `REPLACE_WITH_WORKERS_SUBDOMAIN` values. Then run:
    ```bash
    pnpm check:config
    ```
    ```bash
    pnpm exec node scripts/check-config.ts --deploy staging
    ```
    The second must pass before any deployment request.

**Deferred, because each deploys a Worker:**
- `wrangler secret put` creates and deploys a new Worker version immediately (Cloudflare docs, Secrets).
- `wrangler versions secret put` also needs an existing Worker.
- `wrangler deploy`, in any form.

## 6. Environment isolation (evidence)

| Aspect | Local | Staging (prepared) | Production (future) |
|---|---|---|---|
| Database | Local D1 (`local-briznex-registration`, temp or `.wrangler/`) | `briznex-leads-staging`, ID placeholder | `briznex-registration-production`, ID placeholder; **not created** |
| Turnstile | Simulated (refused outside local) | Live; secret required (`secrets.required`); widget `briznex-turnstile-staging` | Live; dummy secrets refused; widget not created |
| Origins | `localhost:3000`, `:4191` | `https://briznex-web-staging.<subdomain>.workers.dev` | `https://briznex.com` |
| Rate-limit namespaces | 9101 / 9102 | 1101 / 1102 | 1201 / 1202 |
| Notifications | Simulated sink | Simulated sink, recipient `example.invalid` | `unselected` (fails closed) |
| Privacy and retention | `draft-unapproved`; 730 / 30 days provisional | `draft-unapproved`; 30 / 7 days provisional | Not approved; `PRIVACY_DECISIONS_APPROVED=false` fails closed |
| Public URL | n/a | Website: `workers.dev` behind Access; registration: none | Routes defined but not deployable |

**Enforcement (tests run):**
- `check-config` refuses:
  - shared databases, namespaces or origins
  - a staging registration Worker with any public URL
  - placeholder IDs or values at deploy time
  - **any** production deployment
- `config.ts` fails closed on `REPLACE_WITH_` values.
- The gateway fails closed until a real Access team domain and AUD are set.

**D1 location (D136):**
- Jurisdictions available: `eu`, `us`, `fedramp`. None matches Nepal, and none is needed for synthetic staging data. The proposal is no jurisdiction, with location hint `apac` for latency.
- A jurisdiction can only be set at creation. **The staging choice does not decide where production data is processed:** that belongs to the privacy and cross-border review.

## 7. Proposed staging access policy (Cloudflare Access, Zero Trust Free)

| Setting | Value |
|---|---|
| Application | Self-hosted, domain `briznex-web-staging.<subdomain>.workers.dev`. Created **before** the first deployment |
| Policy action | Allow |
| Include | Emails: an explicit list of named testers (product owner plus named reviewers). No domains, groups or "Everyone" |
| Require | Login method: one-time PIN, or the company identity provider if one is connected |
| Session duration | 8 hours |
| Bypass or service-token rules | None |
| Additional layer | The gateway Worker verifies the Access token (RS256 via the team certs endpoint; issuer, audience, expiry) on **every** request, including static assets, and returns 403 otherwise. It returns 503 while unconfigured |
| Other URLs | Website preview and version URLs are off. The registration Worker has no URL at all (service binding only) |
| Indexing | `X-Robots-Tag: noindex, nofollow, noarchive` on every response; staging HTML `noindex`. Neither is relied on for security |

## 8. Secrets status

| Secret | Environment | Status |
|---|---|---|
| `TURNSTILE_SECRET_KEY` | Registration staging | **Not set.** Declared in `secrets.required`, so a deployment fails without it. Set at deployment time; setting it deploys a version |
| Email provider key | — | None: no provider selected |
| Production secrets | — | None configured |

The Access team domain and AUD are identifiers, not secrets, and are configured as variables. No secret value appears in the repository, documentation, test output or this conversation.

## 9. Backend refinements (WP-07B, tested)

| Topic | Change | Evidence |
|---|---|---|
| Notification delivery | Recording failures no longer abort processing. A message the provider accepted but the Worker failed to record is retried after the lease with the **same** idempotency key. Documented as at-least-once; leases only prevent concurrent processing | `notifications.test.ts`: provider-accepted-then-recording-failed |
| Turnstile | Retry after `internal-error` or a timeout reuses the idempotency key; each new verification uses a new key. Hostname, action, age and replay checks unchanged; simulated mode still refused outside local | `verification.test.ts` |
| Rate limiting | IPv6 keyed by /64. Documentation states the limits are approximate, per location and not global, and that the key is pseudonymous, transient and never stored | `abuse.test.ts` |
| Email matching | Local part kept exactly; domain lower-cased and converted to IDNA ASCII; no alias or NFKC folding (D135) | `duplicates.test.ts`, `contract.test.ts` |
| Retention | Documentation separates deletion from live tables from eventual expiry in Time Travel, inboxes and provider systems | doc 15 §9 |
| Placeholders | `REPLACE_WITH_` values fail closed and block deploy readiness | `config.test.ts` |

**Test totals after the refinements:**
- registration: 60/60
- website: 63/63, including 5 gateway tests (valid token, 8 rejection cases, API-only forwarding, fail-closed configuration, committed staging configuration)
- workerd runtime smoke: 12/12. One unexplained failure occurred in the first run of this session; three re-runs passed. The failure output wasn't captured (tracked as R-32).
- `wrangler deploy --dry-run` for both staging Workers: bundled and validated, nothing uploaded.

## 10. Email notification options (no purchase, no sending)

There are three different needs:

| Need | What it is | Example options |
|---|---|---|
| Inbound forwarding | Mail to `privacy@briznex.com` forwarded to an existing inbox | **Cloudflare Email Routing:** free, but requires briznex.com DNS (MX) on Cloudflare |
| Business mailbox | Staff send and receive as `@briznex.com` | Google Workspace, Microsoft 365, Zoho Mail (per-user subscriptions) |
| Transactional sending | The Worker sends the internal notification | See below |

**Transactional options** (prices from current public sources, 2026-12-07; **confirm on each vendor's page before choosing**):

| Provider | Free allowance | Paid entry | Notes |
|---|---|---|---|
| **Cloudflare Email Service (Email Sending)** | Free to **verified destination addresses** on Workers Free and Paid (official docs); arbitrary recipients need Workers Paid (3,000/month included, then $0.35 per 1,000) | — | Fits internal notifications to the company's own verified inbox. Needs a sending domain onboarded on Cloudflare (DNS, WP-09). Native Worker binding; marked Beta in Cloudflare sources |
| Resend | 3,000/month, 100/day (third-party sources) | $20/month for 50,000 | Idempotency-key support to be confirmed in its API docs |
| Postmark | Developer plan, 100/month (sources differ on per-month or per-day) | $15/month for 10,000 | — |
| Brevo | 300/day | — | Also a marketing platform |
| Amazon SES | About $0.10 per 1,000 (one source reports a newer plan at $0.16 per 1,000) | Pay as you go | Needs an AWS account |

**Data-processing considerations for any provider:**
- data processing agreement
- where messages and logs are stored, and how long
- sub-processors
- cross-border transfer
- support for idempotency keys

The minimal notification content limits exposure but does not remove these questions.

**Recommendation for review (not a decision):** Cloudflare Email Service to a verified company inbox, once the briznex.com DNS migration is approved. It keeps processing with an existing processor at $0. Until then, staging uses the simulated sink.

## 11. Cost and usage limits (verified 2026-12-07)

| Service | Free-plan limit (official docs unless noted) | Staging estimate | Cost |
|---|---|---|---|
| Workers requests | 100,000/day. With `run_worker_first`, asset requests invoke the gateway Worker; beyond the free limit they get 429 (no charge) | < 2,000/day | $0 |
| Worker CPU | 10 ms per invocation (Free); 10 ms per Cron invocation | **Not measured at the edge yet.** To measure in the authorised deployment | $0, unless an upgrade is approved |
| Cron Triggers | 5 per account | 1 (staging) | $0 |
| D1 | 5M rows read/day, 100k written/day, 5 GB total, 10 databases; Time Travel 7 days | ≈ 15 rows written per test registration | $0 |
| Rate Limiting binding | No separate charge listed on the pages reviewed | 2 bindings | Confirm when provisioning |
| Turnstile | Free plan: unlimited challenges, 20 widgets, 10 hostnames per widget | 1 widget | $0 |
| Cloudflare Access (Zero Trust Free) | Up to 50 users (Cloudflare plans page via search; account-limits page lists 50 custom applications) | ≤ 10 testers, 1 application | $0 |
| Notifications | Simulated | 0 emails | $0 |

**Total expected: $0/month.** Any plan upgrade needs your approval.

## 12. Remaining steps for a protected staging deployment (each needs approval)

1. Account access and the §5 provisioning (D1, Turnstile, Access, placeholders replaced, `check-config --deploy staging` passing).
2. Add the Turnstile widget to the test form, loaded only in staging builds. The site key is public; the widget script comes from `challenges.cloudflare.com`. Run an accessibility check of the widget.
3. Build the website for staging:
   - `NEXT_PUBLIC_SITE_ENV=staging`
   - `NEXT_PUBLIC_SITE_URL` = the staging `workers.dev` URL
   - `NEXT_PUBLIC_REGISTRATION_API_URL=/api/v1/early-access/registrations`
4. Set `TURNSTILE_SECRET_KEY` with `wrangler versions secret put` during the deployment, then deploy `briznex-registration-staging`. This activates its Cron Trigger. Then deploy `briznex-web-staging`. Confirm Access is in place **before** this step.
5. Verify:
   - unauthenticated requests are denied (website URL, API path, preview URL)
   - the registration Worker has no reachable URL
   - `noindex` headers are present
6. Measure CPU time for registration requests and Cron runs in Workers observability.
7. Run WP-07C.

## 13. Operator procedure without this environment (dashboard or your own computer)

This environment cannot reach Cloudflare (§3). The product owner, or someone they authorise, can complete provisioning without it. Use a computer with the repository checked out at `1f9e8b3` or later, Node 24.23.0 and pnpm 12.25.1.

**A. Confirm the account (dashboard):**
1. Sign in at dash.cloudflare.com with the company account.
2. Check:
   - Manage Account → Members lists only company people, each with two-factor authentication
   - Billing shows the Free plan and no paid subscriptions
   - Workers & Pages has no Worker named `briznex-*`
   - D1 has no database named `briznex-leads-staging`
   - Turnstile has no widget named `briznex-turnstile-staging`
3. Record the account ID and the `workers.dev` subdomain (Workers & Pages → Overview).

**B. Authenticate on your computer.** Either use a browser login, scoped to your session:
```bash
cd apps/registration
```
```bash
pnpm install --frozen-lockfile
```
```bash
pnpm exec wrangler login
```
Or export the scoped token from §3 in your own terminal (never commit it):
```bash
export CLOUDFLARE_API_TOKEN=<token>
```
Then check the identity:
```bash
pnpm exec wrangler whoami
```
It must show the company account.

**C. Database.** Run §5 steps 2–7 exactly. Stop at the first unexpected result. Don't run `wrangler deploy`, `wrangler secret put` or `wrangler versions secret put`.

**D. Turnstile (dashboard).** Follow §5 step 8. Leave the secret key in the dashboard.

**E. Access (dashboard).**
1. Zero Trust → Settings: confirm the Free plan and note the team domain (`https://<team>.cloudflareaccess.com`).
2. Access → Applications → Add an application → **Self-hosted**:
   - name: Briznex staging
   - domain: `briznex-web-staging.<subdomain>.workers.dev`
   - session duration: 8 hours
3. Add one policy:
   - action: Allow
   - include: **Emails**, listing each approved tester
   - require: Login methods → One-time PIN (or the company identity provider)
4. Add **no** other policies, bypass rules or service tokens. Don't use "Protect all Workers": it would affect unrelated Workers.
5. Copy the **Application Audience (AUD) tag**.

**F. If the dashboard won't accept a hostname-based application before the Worker exists**, don't deploy anything to find out. Report it. The fail-closed fallback for the separate deployment approval:
1. Deploy `briznex-web-staging` with the placeholder AUD still in place. The gateway then answers **503 "Staging is not configured"** to every request, so no page, test form or API is reachable.
2. Create the Worker-specific Access application (Workers & Pages → the Worker → Settings → Domains & Routes → Enable Cloudflare Access, production and previews).
3. Set the real AUD and redeploy.

**G. Return the non-secret identifiers.** Send these through the normal channel; none is secret:
- database ID
- `workers.dev` subdomain
- Access team domain
- AUD tag
- Turnstile site key

I then replace the placeholders, run `check-config --deploy staging`, and commit. Never send the Turnstile secret, the API token or a password.

**H. Record of results.** For each step, note the date, the operator and the command output (identifiers only). That record is the independent verification this report requires before any resource is described as created.

## 14. Proposed staging deployment and WP-07C scope

**Deployment authorisation request:**
- steps 1–6 above
- staging only, Access-protected `workers.dev`
- the Cron Trigger active in staging only
- synthetic data only
- simulated notifications (or a verified company inbox, if separately approved)

**WP-07C acceptance** (doc 15 §14, refined):
- access denial tests
- Turnstile widget and server checks (hostname, action, expiry, replay)
- end-to-end synthetic registrations, including duplicates and concurrency
- 429 behaviour, with a review of false positives behind shared addresses
- Cron retries and recovery
- the provider-accepted-but-unrecorded case reviewed in real logs
- CPU measurements against the 10 ms limit
- logs free of personal data
- purge and erasure on staging
- form accessibility checks (doc 14)
- production remains closed

## Update (2026-12-08)

The executable staging procedure, including the fail-closed bootstrap, Turnstile, secrets and hosted acceptance, is now `20-staging-deployment-and-wp07c.md`.

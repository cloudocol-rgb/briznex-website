---
status: Staging D1 provisioned and migrated; both staging Workers deployed (gateway still showing "Staging is not configured"). HTTP Basic authentication prepared, tested locally, NOT yet deployed
version: 2.0
owner: Engineering / product owner (operator)
approval_gate: Protected staging deployment (authorised), via GitHub Actions; product-owner approval of each run
last_reviewed: 2026-12-08
---

# Protected staging through GitHub Actions

Staging is deployed from GitHub's runners, started by hand in the browser. Since D171, staging is protected by **HTTP Basic authentication** in the website Worker, not by Cloudflare Access or Zero Trust (ADR-023). Nothing here needs a terminal.

**Still unauthorised:** production deployment, production infrastructure, DNS changes, public registration, real email delivery and paid services.

## 1. Current state (reported by the product owner, 2026-12-08)

| Item | State |
|---|---|
| D1 `briznex-leads-staging` | Created, migrated, constraint checks passed (provisioning workflow) |
| Turnstile widget and GitHub credentials | Configured |
| `briznex-registration-staging` | Deployed (no public URL) |
| `briznex-web-staging` | Deployed with the earlier Access gateway in bootstrap state, so every request gets "Staging is not configured." That is the intended fail-closed behaviour |
| Hosted checks | Failed immediately after deployment, then the gateway became reachable: deployment propagation. The checks now wait for the new build first (§2) |
| Basic authentication | Prepared on `feat/briznex-deployment-readiness`. **Not deployed** |

## 2. How protection works now

| Layer | Behaviour |
|---|---|
| Every request | `run_worker_first` sends every request, including direct `/_next/static/…` asset URLs, `robots.txt` and the 404 page, through the gateway before anything is served |
| Fail closed | The gateway answers a generic **503 "Staging is not configured."** with no content and no sign-in prompt unless all of these are present: <ul><li>environment `staging`</li><li>both credential secrets, with a password of 32–256 characters</li><li>the rate limiter</li><li>both bindings</li></ul> |
| HTTPS only | Plain HTTP gets a 301 to HTTPS, and never a sign-in prompt. `workers.dev` is also on browsers' HSTS preload list |
| Rate limit before authentication | Every request counts against a per-client-IP limit (120 per minute, `AUTH_RATE_LIMITER`), **before** the password is checked. Over the limit, even the correct password gets **429** for the rest of the minute |
| Authentication | `Authorization: Basic …` must match `STAGING_AUTH_USERNAME` and `STAGING_AUTH_PASSWORD`. Both are SHA-256 hashed and compared in constant time. Anything else gets **401** with `WWW-Authenticate: Basic realm="Briznex staging"` and no content |
| Registration API | Only `/api/v1/early-access/*` is forwarded, through the service binding, **without** the `Authorization` and `Cookie` headers. The registration Worker still has no public URL and keeps its own Origin, Turnstile and rate-limit checks |
| Headers on every response (401, 429 and 503 included) | <ul><li>`X-Robots-Tag: noindex, nofollow, noarchive`</li><li>`Cache-Control: private, no-store`</li><li>`nosniff`</li><li>`X-Frame-Options: DENY`</li><li>`Referrer-Policy: no-referrer`</li><li>`Permissions-Policy`</li><li>HSTS</li></ul>The page CSP from `_headers` is kept |
| Credential storage | GitHub **environment** secrets, then Cloudflare **Worker secrets**, uploaded in the **same version** as the code. They're never in vars, the repository, build output (checked), the frontend or logs |
| Deployment check | The deploy records its commit as `STAGING_BUILD`, which the gateway returns as `X-Staging-Build` **only after sign-in**. The checks wait for that exact commit (§2.1) |

### 2.1 Bounded propagation wait (no weaker acceptance)
After deployment, `qa/staging-check.mjs` makes up to **12 signed-in probes, 10 seconds apart** (at most about 2 minutes, capped at 30 probes in code). It waits until the gateway answers 200 with `X-Staging-Build` equal to the deployed commit. If that never happens, the run fails. The wait decides only **when** the checks start: each acceptance check then runs **once** and must pass exactly as written. There's no retry-until-green.

### 2.2 Limitations compared with Cloudflare Access (accepted by D171)
| Area | Cloudflare Access | Basic authentication |
|---|---|---|
| Who signs in | Named people (email one-time PIN or identity provider) | **One shared username and password** for all testers |
| Second factor | Possible | **None** |
| Removing one tester | Remove their email | **Change the password for everyone** |
| Audit trail | Per-person login logs | **None per person.** Worker logs show requests, not who made them |
| Where it's enforced | Cloudflare's edge, before the Worker runs | **Our gateway code.** A bug here could expose staging; the unit tests and hosted checks guard against that |
| Unauthenticated traffic | Stopped at the edge, free | **Every request runs the Worker** and counts towards the Free-plan daily request and CPU limits. A flood could use up the quota. Staging then stops answering (Cloudflare's limit error); it fails **closed**, not open |
| Guessing protection | Edge controls | Per-IP limit, approximate and per Cloudflare location. Combined with the minimum 32-character random password, guessing is impractical |
| Sign-out | Explicit logout and session expiry | **None.** Browsers keep the credentials until every window of that browser (or the private window) is closed |
| Credential exposure | Short-lived signed token | The password travels base64-encoded in every request. It's protected only by HTTPS, which is always used here |
| Phishing resistance | Identity-provider login | Lower: the browser shows a plain sign-in box |
| Benefit | — | No Zero Trust account. The **full signed-in hosted checks now run in GitHub Actions** after every deployment |

## 3. Safeguards in the workflows (unchanged unless noted)

| Requirement | How it is enforced |
|---|---|
| Manual trigger only | `workflow_dispatch` only |
| Exact source commit | `expected_commit` must be the full 40-character SHA of the branch head, and the checked-out commit in every job |
| Branch | Only `feat/briznex-deployment-readiness`. Environment secrets are released only to that branch |
| Pinned tools, frozen lockfile | Node 24.23.0, pnpm 12.25.1 and Wrangler 4.169.1 are checked; `pnpm install --frozen-lockfile` |
| Tests before credentials | `verify` job with no secrets: <ul><li>format, lint and typecheck</li><li>all unit tests, including the gateway authentication tests</li><li>the runtime smoke test</li><li>`check:config`</li><li>the production build plus `release:verify`</li></ul> |
| Credentials validated (**new**) | Before upload, `write-secrets.ts` refuses: <ul><li>a missing username</li><li>a password shorter than 32 characters or not random enough</li><li>a password that contains the username</li><li>a username with `:` or spaces</li><li>Cloudflare's Turnstile test secrets</li></ul>Values are never printed. Files are `0600` and deleted even when a step fails |
| Target guard (**extended**) | Refuses: <ul><li>any Worker except the two staging Workers</li><li>routes or custom domains</li><li>`run_worker_first` turned off</li><li>a credential-like or `ACCESS_*` plain var</li><li>a missing `secrets.required` entry</li><li>a missing or shared-namespace `AUTH_RATE_LIMITER`</li></ul> |
| Deployed database belongs to staging | `STAGING_D1_DATABASE_ID` must be the one `briznex-leads-staging` in the selected account |
| Never production | No `release:production` step; never targets `briznex-website`; no zone or DNS permission on either token |
| Production registration stays closed | `check:config` enforces `REGISTRATION_OPEN=false` in production |
| Synthetic data only | API probes are rejected before storage. SQL checks use `@example.invalid` and are cleaned up |
| Environment guard (configuration check only) | The `BRIZNEX_ENVIRONMENT_GUARD` variable proves the environment exists. It **doesn't** prove reviewers or branch rules are on |

`--mode bootstrap|protected` and the Access variables are gone. The deploy workflow has only `expected_commit` and `confirm`.

## 4. Browser instructions (no terminal)

### 4.1 Choose the staging credentials
1. In your password manager, create an entry named **Briznex staging** for `https://briznex-web-staging.cloudocol-4b6.workers.dev`.
2. **Username:** a short name with no spaces or colons, for example `briznex-staging`.
3. **Password:** use the password manager's generator with **at least 40 characters**, letters, numbers and symbols. The gateway refuses anything under 32 characters, and the deploy stops before upload.
4. Save the entry. GitHub won't show the password again after you save it as a secret.
5. Share it with testers only through a password manager's secure sharing, never by email or chat. Never paste it into chat with me, an issue, a commit or a screenshot.

### 4.2 Add the two GitHub environment secrets
1. Repository → **Settings** → **Environments** → **staging**.
2. Under **Environment secrets**, add the two credentials:
   - **Add environment secret** → Name `STAGING_AUTH_USERNAME` → paste the username → **Add secret**
   - **Add environment secret** → Name `STAGING_AUTH_PASSWORD` → paste the password → **Add secret**
3. Under **Environment variables**, delete `STAGING_ACCESS_TEAM_DOMAIN` and `STAGING_ACCESS_AUD` if they exist (⋯ → **Delete**). They're no longer read.
4. Check the page still shows:

   | Item | Required |
   |---|---|
   | Required reviewers | you, with *Prevent self-review* **unticked** while you're the only reviewer |
   | Deployment branches | `feat/briznex-deployment-readiness` |
   | Secrets | `CLOUDFLARE_DEPLOY_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, `TURNSTILE_SECRET_KEY`, `STAGING_AUTH_USERNAME`, `STAGING_AUTH_PASSWORD` |
   | Variables | `BRIZNEX_ENVIRONMENT_GUARD` = `briznex-staging`, `STAGING_D1_DATABASE_ID`, `STAGING_TURNSTILE_SITE_KEY` |

The workflow copies these secrets into Cloudflare Worker secrets during deployment. You don't need to enter anything in the Cloudflare dashboard. Leave the `staging-provision` environment as it is.

**Cloudflare Zero Trust:** nothing to set up. If you created an Access application for staging earlier, you can delete it (Zero Trust → Access → Applications). It's no longer used, and leaving it disabled is harmless.

### 4.3 Deploy (after you approve this change)
1. **Actions** → **Staging deploy** → **Run workflow**.
2. **Use workflow from:** `feat/briznex-deployment-readiness`. The form shows only `expected_commit` and `confirm`.
3. `expected_commit`: the full SHA of the branch head. To find it, go to Code → branch `feat/briznex-deployment-readiness` → *Commits* → **Copy full SHA** on the top commit.
4. `confirm`: `deploy protected staging` → **Run workflow**.
5. When the run shows *Waiting for review*: **Review deployments** → tick **staging** → **Approve and deploy**.

**If the form still shows a `mode` field,** GitHub is reading the older copy of the workflow on `main`. Running it would then fail with an "unexpected input" error, and nothing would be deployed. The fix is a small workflow-only pull request that updates `main`'s copy, prepared the same way as before. I'll prepare it when you ask; I'm not authorised to change `main`.

### 4.4 Check it yourself in the browser
1. Open https://briznex-web-staging.cloudocol-4b6.workers.dev in a **private window**. The browser should show its own **sign-in box**, not the site and not "Staging is not configured".
2. Click **Cancel**. You should see only "Authentication required."
3. Reload and sign in with the credentials. The site should appear.
4. Close the private window to sign out.

## 5. Reviewing the results
1. **Run summary:** the commit, the tool versions, the D1 check, and "Hosted acceptance checks passed for this commit".
2. **Deploy log, "Hosted acceptance checks":**
   - the readiness lines, showing how many probes it took
   - one table of about 65 checks. It covers sign-in refusal for pages, a **real asset URL**, the font, `robots.txt`, the 404 page and the API, and the wrong-password and HTTP-to-HTTPS checks
   - the registration Worker being unreachable directly
   - the signed-in page, header, CSP and Turnstile checks
   - the API probes: foreign Origin 403, invalid input 400, invalid Turnstile token 403, and a registration 429 within 14 requests

   All rows must say PASS.
3. **Cloudflare dashboard:**
   - **Workers & Pages** → `briznex-web-staging` → **Settings** → **Variables and Secrets** lists `STAGING_AUTH_USERNAME` and `STAGING_AUTH_PASSWORD` as **Secret** (values hidden), and `ENVIRONMENT` and `STAGING_BUILD` as text.
   - `briznex-website` shows **no new deployment**.
   - DNS is unchanged.
4. **Manual tests still needed** (doc 20 §5.2–5.3, in your signed-in browser):
   - a real Turnstile registration with `@example.invalid` data
   - the duplicate check, outbox and Cron
   - CPU and consumption figures
   - assistive technology

## 6. Rotation and recovery
- **Rotate the password:** generate a new one (§4.1), update the `STAGING_AUTH_PASSWORD` secret, run **Staging deploy** again, and share the new password with testers. The old one stops working once the new version is live.
- **Emergency lock-out without a deploy:** Workers & Pages → `briznex-web-staging` → Settings → **Domains & Routes** → turn **workers.dev** off. Turn it back on when fixed.
- **Signs of guessing or a flood:** Workers & Pages → `briznex-web-staging` → **Metrics**. Many 401 or 429 responses mean someone is trying. Rotate the password, or turn workers.dev off.
- Doc 20 §6 (rollback, teardown) still applies. Revoke both API tokens after acceptance.

## 7. GitHub plan (unchanged)
The repository is **public**, so environments, environment secrets, required reviewers and deployment-branch rules are available on GitHub Free. Logs are public: secrets are masked, and the checks never print credentials or the encoded `Authorization` header.

## 8. What to send back (no secrets)
- the run URL and the deployed commit
- the hosted-check table, or its PASS/FAIL count with any failing rows
- the result of the browser check in §4.4
- the manual test results and the CPU and consumption figures

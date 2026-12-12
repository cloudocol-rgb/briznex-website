---
status: Public staging preview prepared and tested locally (D178, ADR-024). NOT yet deployed. Live staging is still the password-protected build from 15caa40
version: 3.0
owner: Engineering / product owner (operator)
approval_gate: Staging deployment (authorised), via GitHub Actions; product-owner approval of each run
last_reviewed: 2026-12-08
---

# Public staging preview through GitHub Actions

Staging is now a **public preview** of the informational website (D178, ADR-024). It has no sign-in and no Cloudflare Access or Zero Trust: anyone with the link can open it at https://briznex-web-staging.cloudocol-4b6.workers.dev. Registration stays closed, and nothing in staging collects data. Nothing here needs a terminal.

**Still unauthorised:** production deployment, production infrastructure, DNS changes, public registration, real email delivery and paid services.

## 1. What the preview is

| Item | State after the next deploy |
|---|---|
| `briznex-web-staging` | An assets-only Worker serving the static site. No Worker script, bindings, vars, secrets or sign-in |
| Pages | `/`, `/features`, `/solutions`, `/about`, `/early-access`, plus the 404 page. These are the same pages as the production build |
| Not published | `/design-system`, `/early-access/test-form`, the registration API URL and Turnstile |
| Registration | Closed. `POST /api/v1/early-access/registrations` gets the static 404/405; nothing is forwarded |
| Headers | <ul><li>hash-based CSP: no `unsafe-inline`, no Turnstile, `frame-src 'none'`, `frame-ancestors 'none'`</li><li>`X-Robots-Tag: noindex`</li><li>`nosniff` and `X-Frame-Options: DENY`</li><li>immutable caching for static files</li><li>`X-Staging-Build: <commit>`</li></ul> |
| HTTPS | `workers.dev` is under the `.dev` top-level domain, which browsers only ever load over HTTPS (HSTS preload) |
| Kept, untouched | `briznex-registration-staging` (private, no URL), D1 `briznex-leads-staging`, the Turnstile widget and the provisioning workflow, all for later backend testing |

## 2. Safeguards in the deploy workflow

| Requirement | How it is enforced |
|---|---|
| Manual trigger only | `workflow_dispatch` only, `contents: read` |
| Exact source commit | `expected_commit` must be the full SHA of the branch head, and the checked-out commit in both jobs |
| Branch | Only `feat/briznex-deployment-readiness`; environment secrets are released only to it |
| Tests before credentials | The `verify` job has no secrets. It runs: <ul><li>format, lint and typecheck</li><li>all unit tests</li><li>the runtime smoke test</li><li>`check:config`</li><li>the production build plus `release:verify`</li></ul> |
| Only the preview is deployed | `identifiers.ts --mode web` refuses: <ul><li>any Worker name other than `briznex-web-staging`</li><li>a Worker script, bindings, vars, secrets, rate limiters or routes</li><li>`run_worker_first`</li><li>preview URLs</li></ul> |
| Public build is clean | `check-output` fails the build on: <ul><li>an internal route</li><li>a form or test marker</li><li>a registration API URL or Turnstile key</li><li>open registration</li><li>a placeholder or forbidden claim</li><li>missing noindex</li><li>a credential name</li></ul> |
| Never production | No `release:production` step; never targets `briznex-website`; the token has no zone or DNS permission |
| Hosted acceptance | After a bounded wait for `X-Staging-Build` (at most 12 probes, 10 seconds apart), 49 checks each run once and must pass |

## 3. Browser instructions

### 3.1 GitHub settings (Settings → Environments → **staging**)
1. **Keep:**

   | Kind | Names |
   |---|---|
   | Secrets | `CLOUDFLARE_DEPLOY_TOKEN`, `CLOUDFLARE_ACCOUNT_ID` |
   | Variable | `BRIZNEX_ENVIRONMENT_GUARD` = `briznex-staging` |
   | Protection | Required reviewers (you, with *Prevent self-review* unticked); deployment branch `feat/briznex-deployment-readiness` |

2. **No longer used by the deploy workflow:** `STAGING_AUTH_USERNAME`, `STAGING_AUTH_PASSWORD`, `TURNSTILE_SECRET_KEY`, `STAGING_TURNSTILE_SITE_KEY`, `STAGING_D1_DATABASE_ID`.
   - You can delete the two `STAGING_AUTH_*` secrets (⋯ → **Delete**).
   - Keep the Turnstile and D1 values if you want them ready for later backend testing. The `staging-provision` environment is unchanged.
3. **Cloudflare token:** the deploy token now needs only **Account · Workers Scripts · Edit**. Its **D1 · Read** row is no longer used; you can remove it at My Profile → API Tokens → edit.

### 3.2 Deploy
1. **Actions** → **Staging deploy** → **Run workflow**.
2. **Use workflow from:** `feat/briznex-deployment-readiness`.
3. `expected_commit`: the full SHA of the branch head (Code → branch → *Commits* → **Copy full SHA**).
4. `confirm`: `deploy public staging preview` → **Run workflow**.
5. When the run shows *Waiting for review*: **Review deployments** → tick **staging** → **Approve and deploy**.

### 3.3 Check it in your browser
1. Open https://briznex-web-staging.cloudocol-4b6.workers.dev in a **private window**. The home page should appear straight away, with **no sign-in box**.
2. Visit `/features`, `/solutions`, `/about` and `/early-access`. Each should load. The early-access page should show registration as not open yet.
3. `/design-system` and `/early-access/test-form` should show the "Page not found" page.

### 3.4 Optional tidy-up in Cloudflare (not required)
The previous version stored `STAGING_AUTH_USERNAME` and `STAGING_AUTH_PASSWORD` as secrets on `briznex-web-staging`. The assets-only preview doesn't use them.

You can delete them at Workers & Pages → `briznex-web-staging` → Settings → **Variables and Secrets**. That's your choice; I haven't deleted anything.

## 4. Reviewing the results
- **Run summary:** shows the commit, the tool versions, the single target, and "Hosted acceptance checks passed for this commit".
- **Deploy log, "Hosted acceptance checks":**
  - the readiness lines
  - a table of **49 checks**, all PASS:
    - **Pages:** each page returns 200 with no sign-in, and has the right CSP, noindex and security headers. Each has no form, API reference or Turnstile, and is compressed.
    - **Internal routes:** both return 404.
    - **API and registration Worker:** the API isn't forwarded, and the registration Worker is unreachable.
    - **Delivery and routing:** static files, the font and the build marker load correctly; the custom 404 page works; the trailing-slash redirect works; robots.txt has no sitemap.
- **Cloudflare dashboard:**
  - `briznex-web-staging` shows the new version.
  - `briznex-website` and `briznex-registration-staging` show **no new deployment**.
  - DNS is unchanged.

## 5. Recovery
- **Roll back:** Workers & Pages → `briznex-web-staging` → **Deployments** → choose an earlier version → **Rollback**.
- **Take the preview offline:** Workers & Pages → `briznex-web-staging` → Settings → **Domains & Routes** → turn **workers.dev** off.
- **Revoke the deploy token** when staging work ends.

## 6. Open item carried forward
**R-57 (open):** the registration Worker's rate limit hasn't yet been shown to return 429 on Cloudflare. See doc 20 §8. It can't be tested through the public preview, which forwards no API requests. Closing it needs a separately approved, protected backend test route.

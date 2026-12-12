---
status: Prepared in the repository; public deployment NOT authorised
version: 1.0
owner: Engineering
approval_gate: WP-09 production launch (separate authorisation)
last_reviewed: 2026-12-07
---

# Production website deployment

## 1. Hosting architecture (ADR-022)

| Component | Worker | Configuration | Content | Public URL |
|---|---|---|---|---|
| **Production website** | `briznex-website` (existing, connected to this repository) | `apps/web/wrangler.jsonc` | Static export `apps/web/out` (production build). No Worker script, bindings, secrets or jobs | **None yet.** `workers_dev` and `preview_urls` are false and there are no routes. A custom domain is attached in WP-09 |
| Staging website | `briznex-web-staging` | `apps/web/wrangler.staging.json` | Staging export plus an Access-verifying gateway | `workers.dev` behind Cloudflare Access (doc 17) |
| Registration service | `briznex-registration-staging` (staging only) | `apps/registration/wrangler.jsonc` | Worker plus D1 | None (service binding only) |

The production website never contains registration or staging code. The release checks fail if it does.

**What a deployment would do today:** upload the assets to `briznex-website` and publish **nothing**, because the Worker would have no URL. This is not verified at the edge; Wrangler is expected to report that the Worker has no deploy targets. Making the site reachable means attaching `briznex.com` as a custom domain. That is a DNS change, part of WP-09, and needs separate approval.

## 2. Production Wrangler configuration

`apps/web/wrangler.jsonc`:
- `name`: `briznex-website`
- `compatibility_date`: `2026-11-20`
- `workers_dev`: false
- `preview_urls`: false
- `assets`:
  - `directory`: `./out`
  - `not_found_handling`: `404-page`
  - `html_handling`: `drop-trailing-slash` (ADR-012)

The release checks allow only these keys. A `main` script, any binding, `vars`, `secrets`, `triggers`, `routes`, `env` or `run_worker_first` is rejected.

These settings were checked against Cloudflare's static-assets documentation:
- `404-page` serves the nearest `404.html` with status 404.
- `drop-trailing-slash` redirects `/file/`, `/file.html` and `/file/index.html` to `/file` with a 307.
- Assets-only Workers have no script to bill.

## 3. Release scripts

Run from the repository root (each delegates to `apps/web`):

| Script | What it does |
|---|---|
| `pnpm release:build` | Refuses unless the environment is exactly production (§6); never falls back to a development build. Deletes any previous export, builds, runs the existing output and link guards, and writes `.release/build-manifest.json` (environment, URL, commit, export digest). The manifest is git-ignored and outside `out/`, so it is never uploaded |
| `pnpm release:verify` | Verifies the export (§4) |
| `pnpm release:check` | Full readiness. `--dry-run` reports a missing release authorisation without failing |
| `pnpm release:dry-run` | Build → verify → readiness (dry run) → `wrangler deploy --config wrangler.jsonc --dry-run`. **Uploads nothing** |
| `pnpm release:production` | Build → verify → readiness (all blocking) → `wrangler deploy --config wrangler.jsonc`. **The only supported production deployment. Not run.** |

Wrangler is always the pinned website dependency (4.169.1) with the explicit configuration. There is no `npx` and no automatic framework detection. Each step must succeed before the next runs.

## 4. Fail-closed safeguards

`release:check` fails if any of these hold:

| Area | Condition |
|---|---|
| Environment | `NEXT_PUBLIC_SITE_ENV` missing or not `production`; `NEXT_PUBLIC_SITE_URL` missing or not `https://briznex.com`; `NEXT_PUBLIC_REGISTRATION_API_URL` set |
| Workers Builds context | `WRANGLER_CI_OVERRIDE_NAME` set to anything but `briznex-website`; `WORKERS_CI_BRANCH` not `main`; `WORKERS_CI_COMMIT_SHA` different from the checkout |
| Registration | `site.registrationAvailability` not `closed` |
| Wrangler | Configuration file other than `apps/web/wrangler.jsonc`; name, keys or asset settings differ from §2 |
| Export | Missing export or required pages; test-form or design-system files; `_worker.js`, `_routes.json` or Wrangler files; test-only markers (form identifier, simulated outcome, API path, simulated tokens); registration or staging code markers; placeholders or unapproved claims; production pages not `index, follow` or with a canonical outside `briznex.com`; 404 not `noindex`; `robots.txt` not allowing crawling or missing the sitemap; sitemap not exactly the 5 public routes |
| Freshness | No manifest; manifest not for production or `briznex.com`; manifest from another commit; export changed since the production build |
| Authorisation | §5 not satisfied |

**Existing guards are unchanged:**
- build-time exclusion of `*.preview.tsx`
- `check-output.ts`
- `check-links.ts`
- the registration Worker's fail-closed configuration and `check-config`

**Evidence: unit tests.** `scripts/release/checks.test.ts` has 15 tests with synthetic fixtures. They cover the 14 mandatory cases plus tampered configurations, backend markers, placeholders, claims and indexing.

**Evidence: command-level runs** (real scripts, nothing uploaded):

| Run | Result |
|---|---|
| Missing, development or staging environment; wrong URL; API URL set | Build refused |
| Staging export | Rejected (test-form code found in JavaScript chunks; `noindex` pages) |
| Development export | Rejected |
| An exported file edited after the build | Rejected as stale |
| Registration or staging configuration passed with `--config` | Rejected |
| Name override `briznex-web-staging` | Rejected |
| Preview branch | Rejected |
| CI commit mismatch | Rejected |
| Registration open (temporary local edit, reverted) | Build refused and readiness rejected |
| Strict readiness without authorisation | Rejected |
| Production dry-run on `717cb26` | Every check passes except authorisation. Wrangler read 63 files, "No bindings found", nothing uploaded |

**Limits of repository safeguards.** These checks protect the supported workflow only. An account administrator can still upload anything with other tools: the dashboard, a different Wrangler or the API. That is controlled by account membership, two-factor authentication and narrowly scoped API tokens, not by this repository.

## 5. Release authorisation

A real release needs **both**:
1. **A committed `apps/web/release/production-release.json`** with:
   - `authorised: true`
   - the full `approvedCommit` hash
   - `approvedBy`, `approvalReference` and `approvedOn`

   The commit being deployed must be the approved commit, or descend from it and differ **only** in the release file.
2. **`BRIZNEX_RELEASE_COMMIT`**, set to the same hash in the deploy environment (a Workers Builds build variable) for that release.

**Procedure:**
1. The product owner approves commit X in writing.
2. A follow-up commit changes only the release file to name X.
3. That commit is merged to `main` through review.
4. The operator sets `BRIZNEX_RELEASE_COMMIT=X`.
5. The build runs.
6. After the release, the operator removes or changes the variable so a later push can't deploy without fresh approval.

**Committed state:** `authorised: false`.

**Workers Builds clone depth:** if the build checkout is too shallow to contain X, readiness fails closed with "does not descend". Increase the clone depth or authorise HEAD directly.

## 6. Build variables

| Variable | Value | Status |
|---|---|---|
| `NEXT_PUBLIC_SITE_ENV` | `production` | Required |
| `NEXT_PUBLIC_SITE_URL` | `https://briznex.com` | Required |
| `NODE_VERSION` | `24.23.0` | Optional (also read from `.nvmrc`) |
| `BRIZNEX_RELEASE_COMMIT` | Approved commit hash | Required only for an authorised release |
| `NEXT_PUBLIC_REGISTRATION_API_URL` | — | **Prohibited** (the build is refused) |
| Any secret | — | **Prohibited**: the production website has none |

Missing variables stop the build, so a development build can never be produced by this workflow.

## 7. Cloudflare dashboard settings for `briznex-website` (apply only with launch authorisation)

| Setting | Value |
|---|---|
| Production branch | `main` |
| Root directory | `/` |
| Build command | *(leave empty: the deploy script builds and verifies, so the artefact can't be swapped between steps)* |
| Deploy command | `pnpm release:production` |
| Preview builds (Branch control) | **Disabled.** If ever enabled, readiness rejects non-`main` branches |
| Build variables | §6 |
| API token | A user token limited to the company account: Workers Scripts **Edit**, Account Settings **Read**, User Details **Read**, Memberships **Read**. **No** zone permissions (no routes), D1, KV, R2 or Access. Cloudflare's auto-created Builds token is broader (Workers Routes edit on all zones), so prefer a custom token |

Until launch is authorised, leave builds failing or disconnect the repository. A failed build publishes nothing.

## 8. Local verification (Wrangler local runtime, not the Cloudflare edge)

`wrangler dev --config wrangler.jsonc` was run over the production export of `67fe0d8` plus this change:
- **Pages:** the 5 public pages return 200, with the correct title, a canonical URL on `briznex.com` and `index, follow`.
- **Trailing slashes:** `/about/`, `/about.html`, `/features/`, `/index.html` and `/early-access/` each redirect with a 307 to the slash-less URL.
- **Custom 404:** unknown paths, `/early-access/test-form`, `/design-system`, `/api/v1/early-access/registrations`, `/wrangler.jsonc`, `/_worker.js` and `/.release/build-manifest.json` all return the custom 404 page with status 404 and `noindex`. A POST to the API path returns 405 (no Worker).
- **Sitemap and robots:** `sitemap.xml` is served as `application/xml` with the 5 production URLs. `robots.txt` contains `Allow: /` and the sitemap line.
- **Assets:** CSS, JavaScript, WOFF2 fonts and RSC payloads load with no failures. Inter renders on every page; the SVGs are inline. Client-side navigation works. No external requests.

**Not verified:** behaviour at Cloudflare's edge, including headers, caching, the no-URL deployment message, and custom-domain routing.

## 9. Rollback

- **Before a custom domain exists:** nothing is public, so there is nothing to roll back.
- **After launch:**
  ```bash
  pnpm --filter @briznex/web exec wrangler rollback --config wrangler.jsonc
  ```
  This returns to the previous version (or use the dashboard: Worker → Deployments).
- **Emergency withdrawal:** detach the custom domain in the dashboard. This is a DNS-level change that needs the account owner.

## 10. Outstanding launch blockers

- B-01: approved company description, legal name and registered address.
- B-02: contact email.
- B-03: Privacy Notice and Terms (needed for any future form; links stay unpublished until then).
- B-04: outlined SVG wordmark and trademark search.
- WP-09:
  - custom domain and DNS for `briznex.com`
  - security headers (`_headers`) and the CSP decision
  - Search Console
- WP-08:
  - assistive-technology, cross-browser and axe-core testing (doc 14)
  - Lighthouse
- Product owner approval of the exact release commit (§5).

## 11. Security headers (WP-08A)

`scripts/generate-headers.ts` runs in every build (`pnpm build` and `release:build`) and writes `out/_headers`. That file is read by Workers Static Assets and not served itself.

**Contents:**
- A CSP that hashes every inline script and inline style attribute in the export: no `'unsafe-inline'` or `'unsafe-eval'`, plus `frame-ancestors 'none'`.
- `nosniff`, Referrer-Policy, Permissions-Policy, `X-Frame-Options: DENY` and COOP.
- Immutable caching for `/_next/static/*`.
- `X-Robots-Tag: noindex` outside production.

Release verification fails without it, or if any inline hash is missing. Full details are in doc 19 §6.

**When registration opens:**
- **Turnstile:** add `https://challenges.cloudflare.com` to `script-src` and `frame-src` for the form page only.
- **Form posts:** the registration API is same-origin, so `connect-src 'self'` and `form-action 'self'` already allow them.

**At launch (WP-09):** add HSTS on `briznex.com`.


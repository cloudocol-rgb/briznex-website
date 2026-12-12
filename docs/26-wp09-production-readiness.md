---
status: WP-09 assessment complete. Verdict NO-GO until the Class A blockers close. Production deployment, DNS, Vercel and repository-setting changes are NOT authorised
version: 1.0
owner: Product owner (approver), engineering (operator)
approval_gate: G13 production launch (separate written approval)
last_reviewed: 2026-12-11
baseline: 4565689f151f848fd4860d62287076287125c5ef
---

# WP-09 production readiness and launch plan

The website itself is ready: design, motion and content are frozen and every automated check passes. What is not ready is everything around it: company identity, the domain, and the GitHub and Cloudflare safeguards. Those are owner actions, listed in §3.

## 1. Final staging acceptance (live, 2026-12-11)

| Check | Result | Evidence |
|---|---|---|
| Deployed build | `4565689…` on HEAD and GET, cache-busted | `X-Staging-Build` header |
| GitHub Actions | Staging deploy run 48617708610 succeeded; 49/49 hosted checks | Run log |
| Pages | `/`, `/features`, `/solutions`, `/about`, `/early-access` 200; unknown path 404 | Live browser |
| Layout | No horizontal overflow on 6 pages × 7 widths (320–1920) after every reveal has played | Playwright |
| Console | 0 errors on 42 page loads | Playwright |
| Automated accessibility | axe-core 4.14 (WCAG 2.0/2.1/2.2 A/AA + best practice): 0 violations on 6 pages at 320, 768 and 1440 | Playwright + axe |
| Keyboard | Every focus stop shows a ring (11–23 stops per page at 375 and 1440); skip link first, on top of the header, moves focus to `main` | Playwright |
| Tabs | Arrow keys move selection; exactly one panel exposed each time | Playwright |
| FAQ, mobile menu | Enter/Space toggle the FAQ; the menu opens, Esc closes it and returns focus | Playwright |
| Motion | 0 running animations once played; with reduced motion, 0 running and 0 hidden | Playwright |
| HTTPS | `workers.dev` is HSTS-preloaded, so browsers only use HTTPS | — |
| Security headers | Hash-based CSP, nosniff, DENY, COOP, Permissions-Policy, noindex | Hosted checks |
| Internal endpoints | `/design-system`, `/early-access/test-form` 404; registration API POST 405; registration Worker unreachable | Hosted checks |
| Registration | Closed: no form, no API, no Turnstile in any page | Hosted checks |

**Lighthouse 12.8.2** (staging, single run per page; lab data, not real-user Core Web Vitals):

| Preset | Performance | Accessibility | Best practices | SEO | LCP | TBT | CLS |
|---|---|---|---|---|---|---|---|
| Mobile, 5 pages | 96–99 | 100 | 100 | 66* | 1.97–2.47 s | 61–179 ms | 0 |
| Desktop, 5 pages | 100 | 100 | 100 | 66* | 0.51–0.57 s | 0 ms | 0 |

\* The only SEO failure is `is-crawlable`, because staging is deliberately `noindex`. The **production build** scores SEO 100 on all 5 pages.

**Not done here:** screen-reader testing with NVDA, JAWS, VoiceOver or TalkBack. None is available in this environment; the browser accessibility tree was checked instead. A 30-minute manual pass with VoiceOver (macOS or iPhone) or NVDA (Windows, free) is listed as C-01.

**Repository checks (Node 24.23.0):**
- format, lint and typecheck pass
- tests: website 102/102, registration 61/61, runtime smoke 12/12
- `check:config` passes
- production `release:build` and `release:verify` pass
- `release:check` passes every group except authorisation, which blocks by design until you approve a commit

## 2. Launch blockers

### A. Mandatory before the marketing website launches

| ID | Requirement | Who | Notes |
|---|---|---|---|
| A-1 (B-01) | Registered legal name of Cloudocol Technologies, country of registration, and the one-line company description to publish | You | Fills the footer © line and the Organization structured data |
| A-2 (B-02) | One public contact email (for example a role address on `briznex.com`) | You | Enables the contact line and the FAQ answer that needs it |
| A-3 (B-03, reduced) | A short **Privacy Notice** page. The site sets no cookies and has no analytics or forms, but Cloudflare processes request logs (IP addresses) | You or counsel | Terms of Use are not needed until there is a form or account (moved to B) |
| A-4 (B-10) | Written confirmation that every capability the site presents is available in the live application: proforma invoices, production and delivery tracking, supplier coordination, client payments, post-dated cheques, expenses, bank statement matching, VAT records, Owner/Accountant/Staff roles and Owner's Vault | You | Read-only evidence: the live application's code has routes for each of these (`/api/pis`, `/production`, `/deliveries`, `/api/cheques`, `/api/client-payments`, `/api/expenses`, `bank-statements`, `vat-tax`, `owner`). A route is evidence a module exists, not that it is complete |
| A-5 (B-06) | Who controls the domain registration, which nameservers `briznex.com` uses, and access to that DNS, the Vercel project and the Cloudflare account | You | §4. I could read the A/CNAME records, but not the nameservers or mail records |
| A-6 | Decide the launch shape (recommended: Phase 1 in §4, which leaves the application untouched) | You | — |
| A-7 | Protect `main` and create the `production` environment (§5) | You | Prepared; settings unchanged |
| A-8 | Written approval of the exact release commit, then a commit that sets `production-release.json` to authorise it | You, then engineering | docs/18 §5 |
| A-9 (B-07) | Name the launch approver(s); for a solo founder that is you | You | — |
| A-10 (B-04, decision) | Accept the interim live-text wordmark for launch, or wait for a designer's outlined SVG and trademark search | You | The interim lockup renders correctly; the risk is legal, not visual |

### B. Mandatory before registration opens

| ID | Requirement |
|---|---|
| B-1 | Privacy Notice covering registration data; consent wording; retention (D36, D37, D57) |
| B-2 | Terms of Use |
| B-3 | Email provider and notification sender (Q-12) |
| B-4 | Production registration Worker, production D1 and Turnstile on the production hostname: separate approval (WP-07) |
| B-5 | Rate limiting decision (R-57) |
| B-6 | CSP update for Turnstile on the form page only (docs/18 §11) |

### C. Recommended, not blocking

| ID | Improvement |
|---|---|
| C-01 | Manual screen-reader pass (VoiceOver or NVDA) on Home, Features and the 404 page |
| C-02 | Open Graph image (proposal: 1200 × 630, see §6). Without it, links share as text with the small icon |
| C-03 | Organization and WebSite structured data, once A-1 is supplied (no invented fields) |
| C-04 | Google Search Console verification and sitemap submission (§8) |
| C-05 | "Sign in" link to `app.briznex.com`, after the application move (S6) |
| C-06 | 404 page carries two robots tags (`noindex` and `noindex, follow`); harmless, tidy later |
| C-07 | Real-user Core Web Vitals: Cloudflare Web Analytics is free and cookieless, but needs a decision and a CSP entry |

## 3. Information and decisions needed from you

1. **Company details (A-1):**
   - legal name
   - registration country
   - the published description
   - optionally a registered address
2. **Contact email (A-2):** one address to publish.
3. **Privacy Notice (A-3):** your own text, or approval of a short draft for counsel to review.
4. **Capability confirmation (A-4):** a yes, or the list of items to remove.
5. **Domain facts (A-5).** Answer from your dashboards:
   - Where is `briznex.com` registered?
   - Under Cloudflare → Websites, is `briznex.com` listed as an active zone? If it is, its DNS page is the source of truth. If not, which nameservers does the registrar show?
   - Which Vercel account and project serve www?
6. **Launch shape (A-6):** Phase 1 (recommended) or the full move in one step.
7. **Wordmark (A-10):** launch with the interim mark, or wait.
8. **Deployment path:**
   - Approve the GitHub Actions production workflow (`production-deploy.yml`) as the only path.
   - Approve disconnecting Workers Builds from `briznex-website`, if it is connected (docs/18 says it is).

## 4. Domain architecture and application migration (read-only findings)

**Observed today:**
- `briznex.com` → A `64.29.17.1`, `216.198.79.1` (Vercel). It answers with a 308 redirect to `https://www.briznex.com/` for every path, and sends HSTS `max-age=63072000`.
- `www.briznex.com` → CNAME `0f38a9a63d177867.vercel-dns-017.com` (Vercel). It serves the live application: a single-page app whose `/signin` returns 200.
- `app.briznex.com` → does not exist (NXDOMAIN).
- **Application dependencies seen in its public code:**
  - It calls only same-origin relative paths (`/api/auth/login`, `/api/auth/me`, `/api/auth/mfa`, `/api/auth/logout`, `/api/pis`, `/api/cheques` and others), so the API moves with whichever host serves the app.
  - It never reads `document.cookie`, so the session is most likely an HttpOnly server cookie.
  - It uses `window.location.origin` in one place, which needs a check for absolute links.
- **Bot challenge:** `/api/auth/me` answers 403 with a Cloudflare-style challenge (`cf-mitigated: challenge`) while also reporting `server: Vercel`. Where that challenge is configured has to be confirmed, because the new hostname must be added to it.
- **Not readable from here:** nameservers, MX/SPF/DKIM/DMARC records, Vercel environment variables, the cookie `Domain` attribute, and email templates.

**Cloudflare requirement:** attaching `briznex.com` to the Worker as a Custom Domain requires `briznex.com` to be an **active zone in the same Cloudflare account** (Cloudflare nameservers). If DNS is hosted elsewhere, the zone must move to Cloudflare first, with every existing record (mail included) copied across and checked before the nameservers change. That is free, but it is a separate, approved step.

### Phase 1 (recommended): marketing site on the apex; application untouched

The apex today only redirects to www, so the application never runs there. Moving the apex to the marketing site changes nothing for the application and needs no application changes.

1. **Inventory:**
   - Screenshot the full DNS record list and the Vercel project's Domains page.
   - Note the MX, TXT, CAA and every other record.
2. **Redirects for old links:** add a `_redirects` file to the marketing site (prepared below, not committed), so any old `briznex.com/<app path>` link still reaches the application on www.
3. **Deploy:** deploy the approved commit to `briznex-website`. With no domain attached, nothing is public yet.
4. **Attach the domain:**
   1. In Cloudflare DNS, delete only the apex A records (they point to Vercel).
   2. Go to Workers & Pages → `briznex-website` → Settings → Domains & Routes → Add → Custom domain → `briznex.com`.
   3. Wait until the certificate shows **Active**.
5. **HTTP to HTTPS:** turn on SSL/TLS → Edge Certificates → **Always Use HTTPS**. This is a free zone setting.
6. **Verify:**
   - Run the production acceptance checks, with `APP_URL=https://www.briznex.com` for continuity.
   - Open `www.briznex.com/signin` in a private window and sign in.
7. **Vercel:** later, remove `briznex.com` from the Vercel project's Domains list (it will show as misconfigured until then). www stays as it is.

**Prepared `_redirects` (Phase 1).** Application paths go to www with 302 while temporary:

```
/signin              https://www.briznex.com/signin              302
/pis                 https://www.briznex.com/pis                 302
/pis/*               https://www.briznex.com/pis/:splat          302
/clients             https://www.briznex.com/clients             302
/clients/*           https://www.briznex.com/clients/:splat      302
/suppliers           https://www.briznex.com/suppliers           302
/suppliers/*         https://www.briznex.com/suppliers/:splat    302
/client-payments     https://www.briznex.com/client-payments     302
/supplier-payments   https://www.briznex.com/supplier-payments   302
/bank-statements     https://www.briznex.com/bank-statements     302
/expenses            https://www.briznex.com/expenses            302
/production          https://www.briznex.com/production          302
/inventory           https://www.briznex.com/inventory           302
/reports             https://www.briznex.com/reports             302
/vat-tax             https://www.briznex.com/vat-tax             302
/owner               https://www.briznex.com/owner               302
/settings            https://www.briznex.com/settings            302
/api/auth/*          https://www.briznex.com/api/auth/:splat     307
```

None of these collides with a marketing page. The route list was taken from the application's public code, so confirm it with the application's developer.

### Phase 2 (later, separate approval): application to `app.briznex.com`, www to marketing

1. **Add the hostname in Vercel:** Vercel → project → Settings → Domains → Add `app.briznex.com`. Vercel shows the exact DNS record to create; add that record exactly (DNS only, grey cloud, if the zone is on Cloudflare).
2. **Before telling anyone,** with www still serving the application:
   - **Sign-in:** test sign-in, two-factor sign-in, sign-out, session expiry and the "remember me" behaviour on `app.`. Users will sign in once more, because host-only cookies do not carry over.
   - **Bot challenge:** add `app.briznex.com` to wherever the challenge and any Turnstile site key are configured.
   - **Server settings:** search the Vercel environment variables and the server code for `www.briznex.com`: allowed origins, CSRF trusted origins, cookie `Domain`, absolute URLs, webhook and import endpoints.
   - **Emails:** update the base URL in email templates (invitations, notifications, any password or two-factor recovery).
   - **Uploads:** test file upload and download (`/api/files`) and the bank-statement import.
3. **Announce** the new address to the application's users.
4. **Switch www:**
   1. In Vercel, set `www.briznex.com` to redirect to `app.briznex.com` (308, path kept) for a transition period.
   2. Change `_redirects` targets from www to `app.`.
5. **Hand www to the marketing site:**
   1. Delete the www CNAME.
   2. Add `www.briznex.com` as a second Custom Domain on `briznex-website`.
   3. Add one redirect rule (www → apex, 301), or keep www as an alias. The canonical URL is already `briznex.com`, so either is safe for SEO.
6. **Watch the application** for a week, then change the 302s to 301s.

**Rollback** for each step: restore the screenshotted record or detach the custom domain. DNS changes take effect within minutes on Cloudflare.

## 5. GitHub configuration (prepared; settings unchanged)

**Visibility.** Keeping the repository public is acceptable:
- **Credentials:** no credential is in it. The build guards and secret names keep it that way, and GitHub secret scanning is free for public repositories.
- **Code and IP:** the compiled site is public anyway; the source adds little to what a competitor can copy.
- **What public does expose:** the internal planning documents (`docs/`), including the decision and risk registers, the launch blockers and this domain plan.
- **Privacy has a price:** on a free personal account, **required reviewers on environments and branch rulesets are not available for private repositories**. Making it private would remove the deployment approval gate unless you pay for GitHub Pro.
- **Recommendation:** stay public. If the planning documents matter, move `docs/` to a separate private repository later.

**Branch ruleset for `main`.** Settings → Rules → Rulesets → New ruleset → New branch ruleset:
1. Name: `Protect main`. Enforcement: **Active**. Bypass list: **empty**.
2. Target branches → Add target → **Include default branch**.
3. Tick **Restrict deletions** and **Block force pushes**.
4. Tick **Require a pull request before merging**, with **Required approvals: 0**. A solo maintainer can't approve their own pull request, so 0 lets you merge your own work once checks pass. Tick **Require conversation resolution**.
5. Tick **Require status checks to pass** → Add checks → `Verify` (from the new CI workflow; it appears after its first run on a pull request). Tick **Require branches to be up to date**.
6. **Create**.

**Production environment.** Settings → Environments → New environment → `production`:
1. **Required reviewers:** you. Leave **Prevent self-review** unticked.
2. **Deployment branches and tags:** Selected branches → add `main`.
3. **Environment secrets:**
   - `CLOUDFLARE_DEPLOY_TOKEN`: a **new** Cloudflare token (My Profile → API Tokens → Create → Custom). Permissions: Account · Workers Scripts · Edit, for this account only. No zone permissions.
   - `CLOUDFLARE_ACCOUNT_ID`.
4. **Environment variable:** `BRIZNEX_ENVIRONMENT_GUARD` = `briznex-production`.

**Workflows added on this branch** (inactive until merged):

| File | Runs | Does |
|---|---|---|
| `.github/workflows/ci.yml` | Every pull request into `main`; manual | Format, lint, typecheck, all tests, config isolation, staging build with guards, production build and verification. No secrets |
| `.github/workflows/production-deploy.yml` | Manual only, from `main` | Same checks; then, after your approval, `pnpm release:production` (which refuses to upload unless the committed release file authorises the commit), then the live acceptance checks |
| `qa/production-check.mjs` | Called by the workflow | 45+ read-only checks: identity of every page against the deployed export, indexing, canonical URLs, CSP and HSTS, internal routes, 404, redirects, robots, sitemap, HTTP to HTTPS, and optional www and application continuity. Tested against the production build locally: 45/45 |

**Production-only HSTS** was added to the generated headers: `max-age=63072000`, the same policy browsers already hold for `briznex.com`, with no `includeSubDomains` or `preload`. Staging is unchanged.

## 6. SEO

| Item | State |
|---|---|
| Canonical URLs | `https://briznex.com/…` on every production page; staging uses its own host and is `noindex` |
| Titles and descriptions | Unique on all 5 pages; Lighthouse SEO 100 on the production build |
| Open Graph / Twitter | Title, URL, site name, locale and type are present; **no image** (card `summary`). Proposal sent: `briznex-og-proposal.png`, 1200 × 630, using the approved headline, palette, lockup and labelled sample data |
| Sitemap / robots | Production: exactly the 5 public URLs; `Allow: /` with the sitemap line. Staging: `X-Robots-Tag: noindex, nofollow` on every response |
| Structured data | None yet. Organization needs the A-1 details: `name` (legal name), `url` (`https://briznex.com`), `logo`, optionally `email` (A-2) and `address`. WebSite needs only the name and URL. Nothing is invented |
| Search Console | Domain property → TXT record at the DNS host (§8) |

## 7. Production launch sequence (browser only)

1. **Close the blockers:** answer §3; close A-1 to A-5 and A-10. Engineering puts the company details, contact and Privacy Notice in a pull request; you review the preview on staging.
2. **GitHub:** create the ruleset and the `production` environment (§5).
3. **Merge to `main`:** open a pull request from `feat/briznex-deployment-readiness` into `main`. CI runs; when **Verify** is green, **Merge**.
4. **Approve the release commit:**
   1. Engineering opens a second pull request that only sets `apps/web/release/production-release.json` (`authorised: true`, `approvedCommit` = the main commit from step 3, your name, reference and date).
   2. You merge it.
   3. Note both SHAs: `approved_commit` is the one named in the file; `expected_commit` is the new head of `main`.
5. **Cloudflare:** if Workers Builds is connected to `briznex-website`, disconnect it (Worker → Settings → Builds → Disconnect), so GitHub Actions is the only path.
6. **First deploy (nothing public yet):**
   1. Actions → **Production deploy** → Run workflow from `main`.
   2. Enter both SHAs and the confirmation text, and untick **run_live_checks**.
   3. Approve the `production` review when asked.
7. **Domain:** do Phase 1 steps 1, 2 and 4–5 (§4) in a quiet hour.
8. **Second run:** rerun the workflow with **run_live_checks** ticked. Every check must pass.
9. **Check in your browser (private window):**
   - `https://briznex.com` and all 5 pages
   - `http://briznex.com` redirects to HTTPS
   - `https://www.briznex.com/signin` still works and you can sign in
   - `https://briznex.com/signin` redirects to www
10. **Search Console:** §8.

## 8. Rollback and post-launch checks

**Rollback:**

| Problem | Action | Time |
|---|---|---|
| Bad content or styling | Cloudflare → Workers & Pages → `briznex-website` → Deployments → previous version → **Rollback** | ~1 min |
| Domain or certificate problem | Detach the custom domain and restore the two apex A records to Vercel from the screenshot. The apex returns to redirecting to the application | Minutes |
| Application affected (not expected in Phase 1) | Same as above; the application on www is never changed in Phase 1 | Minutes |

**First 24 hours:**
- Rerun the workflow's acceptance checks.
- Sign in to the application.
- Check Cloudflare → `briznex-website` → Metrics for errors.
- Share a page link in a messaging app to see the preview.

**SEO, first week:**
1. Search Console → Add property → **Domain** `briznex.com` → copy the TXT record → add it at the DNS host → Verify.
2. Sitemaps → submit `https://briznex.com/sitemap.xml`.
3. URL Inspection → request indexing for `/`.
4. After a few days, check Pages → Indexed, and confirm no staging URL appears.
5. Once the application moves (Phase 2), confirm the application's old www pages drop out and the marketing pages replace them.

---
title: Technical architecture
status: approved-preliminary
version: 1.0
owner: Briznex product owner (Cloudocol Technologies)
approval_gate: G2
last_reviewed: 2026-12-07
sources: Phase 2; Phase 8 sections 8.6–8.7
---

# Technical architecture

> This document was consolidated in WP-01 from the approved planning records (Phases 0–8 and the UX/WCAG revisions). Later decisions supersede earlier text: where this file and `docs/08-decision-register.md` disagree, the decision register wins; where values disagree with `apps/web/src/styles/tokens.css`, the code wins and this file must be corrected in the same pull request.

> **Superseded content:** Node 24 / pnpm 12 / exact versions are recorded in section 8.7 and ADR-018; versions installed on 2026-12-07 used the install-day fallback column (D99).

# PHASE 2: Technical Architecture

## 2.1 Revised architecture proposal

```
Visitor ──HTTPS──▶ Cloudflare edge (zone: briznex.com, proxied)
  ├─ briznex.com/*      ▶ Worker "briznex-web" (assets-only; out/ from next build)
  │                        html_handling=drop-trailing-slash, not_found_handling=404-page
  │                        _headers generated per environment (CSP, HSTS, X-Robots-Tag)
  ├─ briznex.com/api/*  ▶ Worker "briznex-forms" (separate deployable)
  │                        → Turnstile Siteverify → D1 (leads) → notification email (waitUntil)
  ├─ www.briznex.com    ▶ 301 redirect to apex (Redirect Rule)
  └─ Web Analytics beacon (production only, if D6 approved)

staging.briznex.com + preview URLs ▶ Cloudflare Access (allowlisted emails) ▶ briznex-web [staging]
                                     forms worker [staging] with Turnstile test keys + staging D1
app.briznex.com ▶ future SaaS: separate repository, deployment, auth and data. Not in scope.
```

- **Pages:** every page is built to static HTML at build time. Pages are React Server Components; client components are used only for the mobile menu and the form.
- **No server runtime for pages.** Static export doesn't support middleware, rewrites, headers in `next.config`, ISR or route handlers that need a server. Headers come from `_headers`; redirects from `_redirects` or zone rules.
- **Images:** `images.unoptimized` (or a build-time loader). Responsive AVIF and WebP variants are prepared before the build.
- **Separation from the app** (corrections 1 and 12; project context): no shared code, cookies, authentication or deployment with `app.briznex.com`. Only links will connect them, and those links are hidden until the app exists.

### Static routing, canonical URLs and 404 (correction 3)
- `output: 'export'` with `trailingSlash: false` produces `/features.html` and so on.
- Workers static assets is set to `html_handling: "drop-trailing-slash"`: `/features` serves `features.html`, and `/features/` redirects to `/features`.
- **Redirect status code:** Cloudflare's asset redirects are documented as 307 (temporary). The canonical tag, sitemap and internal links all use the no-slash form, so consistency doesn't depend on that redirect. If a permanent (301) redirect is wanted, add explicit `_redirects` rules. Check behaviour on staging.
- **404:** `app/not-found.tsx` produces `404.html`. `not_found_handling: "404-page"` serves it with a real **404 status**, so no "soft 404s". It includes `noindex`.
- **Canonical URL:** absolute, `${SITE_URL}${path}`, no trailing slash, no query string. Home is `https://briznex.com/`.
- **Duplicate hosts:** `www` redirects to the apex domain (301). The production Worker has `workers_dev = false`, so no duplicate `*.workers.dev` copy exists.

### Environment metadata and indexing safeguards (corrections 2 and 4)
Google's guidance: `robots.txt` controls **crawling**, not indexing. A page blocked by robots.txt can still be indexed, and crawlers can't see a `noindex` on a blocked page. So the layers are:

1. **Cloudflare Access (primary):** staging, previews and `workers.dev` all require authentication.
2. **`X-Robots-Tag: noindex, nofollow`** on every response in non-production environments, generated into `_headers` at build time.
3. **`<meta name="robots" content="noindex, nofollow">`** on every page when `SITE_ENV !== "production"`.
4. **robots.txt** in non-production environments **doesn't block crawling** (so `noindex` can be seen) and has no sitemap reference. In production it allows crawling and references the sitemap.
5. **CI checks on the build output:**
   - A production build fails if any indexable page contains `noindex`.
   - A non-production build fails if any page lacks it.
   - A production build fails unless `SITE_URL === "https://briznex.com"`.
6. **Enabling indexing** is a separate approval, G13(e).

## 2.2 Architecture decision records

ADRs use the Context / Decision / Consequences format. They will be committed to `docs/adr/` only after authorisation.

| ADR | Decision | Status | Key consequence |
|---|---|---|---|
| 001 | Next.js App Router with static export | Approved (D1) | No server features. Headers and redirects handled on Cloudflare |
| 002 | Cloudflare Workers Static Assets, an assets-only Worker | Approved (D8) | Requests for static files are free and unlimited (per Cloudflare docs) |
| 003 | Separate `briznex-forms` Worker + Turnstile + D1 + notification email | Proposed (D2 preference) | Independent deployment. Fails closed (refuses rather than fakes success) |
| 004 | TypeScript 6.0.x, ESLint 9.39.x | Conditionally approved (D3) | Newest majors are blocked by peer dependencies (section 2.3) |
| 005 | pnpm via Corepack, exact versions, frozen lockfile, `minimumReleaseAge` of 7 days, allowlist for install scripts (`onlyBuiltDependencies`) | Approved (D4) + Proposed (policies) | Reproducible builds; protection against tampered new releases |
| 006 | Tailwind CSS v4; tokens in CSS `@theme` | Proposed | Tokens can change without editing components |
| 007 | Content in typed modules; capability register with a build-time check on what can be published | Proposed | No CMS. Overclaiming is blocked in code |
| 008 | Environment model and four-layer indexing safeguards | Approved (D9) + Proposed (details) | See section 2.1 |
| 009 | CSP using per-page SHA-256 hashes, generated after the build into `_headers` | Proposed | A strict CSP without nonces (not possible on a static site) |
| 010 | Cloudflare Web Analytics, production only | Proposed (D6), privacy review pending | No cookie banner expected; aggregate data only |
| 011 | Inter, self-hosted through `next/font/local` (font files in the repository, OFL licence) | Proposed (D5) | No network dependency at build time; no requests to third parties |
| 012 | URLs without trailing slash, lowercase and hyphenated | Proposed | See section 3.5 |
| 013 | Ready for translation; no locale routing at launch | Proposed (D10) | `/ne/` can be added later through `[locale]` and `generateStaticParams` |
| 014 | Marketing site and SaaS app separated | Approved | Separate repositories, domains and pipelines |
| 015 | Single repository (pnpm workspace): `apps/web` and `workers/forms`, deployed separately | Proposed | One place for governance; independent releases |

## 2.3 Dependency compatibility assessment

Checked on 2026-12-07 against the npm registry. **This will be repeated immediately before installation (G8).**

| Package | Candidate | Note |
|---|---|---|
| next | **16.5.0** (published 2026-12-02) | Requires Node ≥ 20.9. React peer ^19. A 7-day minimum release age means installing on or after 2026-12-09, or falling back to 16.4.6. Next 16 has no `next lint`, so ESLint runs through its own command |
| react / react-dom | 19.3.1 | Satisfies Next's peer range |
| typescript | **6.0.3** | 7.0.2 is excluded because `eslint-config-next@16.5.0` and `typescript-eslint@8.74.0` require TypeScript < 6.1.0 |
| eslint | **9.39.5** | 10.16.0 is excluded because `eslint-plugin-react@7.37.5`, `eslint-plugin-import@2.32.0` and `eslint-plugin-jsx-a11y@6.10.2` support ESLint only up to 9 |
| eslint-config-next | 16.5.0 | Includes jsx-a11y, react-hooks and typescript-eslint |
| tailwindcss, @tailwindcss/postcss | 4.3.5 | |
| prettier / prettier-plugin-tailwindcss | 3.10.2 / 0.8.1 | Development only |
| lucide-react | 1.88.0 | Imported one icon at a time |
| @types/react / @types/node | 19.3.3 / matching the Node major | |
| wrangler | 4.171.0 | Development and deployment only |
| Phase 10–11 only | @playwright/test 1.65.2 (Next peer ^1.51.1 ✓), @axe-core/playwright 4.14.1, @lhci/cli 0.16.1 | Development only |
| Forms Worker | wrangler, typescript; Vitest with the Workers pool for tests | Versions validated at G8. No framework needed |
| **Not used** | `geist`, UI kits, CSS-in-JS, animation libraries, zod (a small hand-written validator is enough) | Kept minimal |

**Security advisories:** the npm bulk advisory API returned **no advisories** for the candidate versions (next, react, react-dom, tailwindcss, lucide-react, typescript, eslint, eslint-config-next, prettier, wrangler) on 2026-12-07. The GitHub advisory database couldn't be queried from this session.

**Gate before installation (correction 8):**
1. Latest stable release (not canary, rc or beta)
2. Peer-dependency matrix
3. `pnpm audit` / advisory check
4. At least 7 days since release
5. Licence (MIT / ISC / Apache-2.0 / OFL for fonts)
6. Changelog reviewed for minor versions
7. Maintenance activity

**Node.js:** recommend **24.x Active LTS**, pinned through `.nvmrc` and `engines`. 22.x (maintenance LTS until April 2027) is the fallback. This session has Node 22.23.5; Node 24 availability in Cloudflare and Actions builds will be checked at G8.

## 2.4 Repository structure (to create after G8)

```
briznex-website/
├─ apps/web/                     Next.js marketing site
│  ├─ src/app/(marketing)/       page.tsx, features/, solutions/, about/, contact/, early-access/
│  ├─ src/app/(legal)/           privacy/, terms/
│  ├─ src/app/                   layout.tsx, not-found.tsx, sitemap.ts, robots.ts, opengraph-image.png
│  ├─ src/components/{ui,layout,sections}/
│  ├─ src/content/               pages/*.ts, capabilities.ts (register), legal/*.md
│  ├─ src/config/                env.ts (validated build-time config), site.ts, routes.ts
│  ├─ src/lib/                   metadata.ts, jsonld.ts
│  ├─ src/styles/globals.css     Tailwind + @theme tokens
│  ├─ src/fonts/                 Inter variable woff2 (OFL)
│  ├─ public/                    favicons, prepared images
│  ├─ scripts/                   postbuild: generate _headers + CSP hashes; output assertions; link check
│  ├─ tests/                     Playwright + axe (Phase 10)
│  └─ next.config.ts, wrangler.jsonc, tsconfig.json, eslint.config.mjs
├─ workers/forms/                Early-access endpoint (deployed separately)
│  ├─ src/{index,validate,turnstile,notify}.ts
│  ├─ migrations/0001_early_access.sql
│  ├─ test/
│  └─ wrangler.jsonc
├─ docs/{adr,requirements,content,runbooks}/
├─ .github/{workflows/{ci,deploy-web,deploy-forms}.yml, dependabot.yml, CODEOWNERS, pull_request_template.md}
└─ package.json, pnpm-workspace.yaml, pnpm-lock.yaml, .npmrc, .nvmrc, .editorconfig,
   .gitignore, .env.example, prettier.config.mjs, README.md
```

## 2.5 Environment configuration strategy (corrections 4 and 6)

| | Local | Preview (per PR) | Staging | Production |
|---|---|---|---|---|
| Triggered by | `pnpm dev` | PR push → `wrangler versions upload` | Merge to `main` | Manual run with GitHub Environment approval (G13) |
| URL | localhost | Worker preview URL | staging.briznex.com | briznex.com |
| `SITE_ENV` | development | preview | staging | production |
| Indexing | noindex | noindex + header | noindex + header | index (after G13e) |
| Cloudflare Access | — | Yes | Yes | No |
| Turnstile | Test keys | Test keys | Test keys or staging widget | Production widget |
| D1 | Local | Staging DB | Staging DB | Production DB |
| Analytics | Off | Off | Off | On (if D6 approved) |

**Public config, baked into the static build:**
- `NEXT_PUBLIC_SITE_URL`
- `NEXT_PUBLIC_SITE_ENV`
- `NEXT_PUBLIC_FORM_ENDPOINT`
- `NEXT_PUBLIC_TURNSTILE_SITE_KEY` (public by design)
- `NEXT_PUBLIC_CF_BEACON_TOKEN` (public)

`src/config/env.ts` checks these at build time and fails the build if any are invalid. **Anything in the static build is public: secrets never go there.**

**Secrets, held only by the forms Worker:**
- `TURNSTILE_SECRET_KEY`, stored with `wrangler secret`
- D1 binding
- Notification address, stored as a Worker variable

**CI:** `CLOUDFLARE_API_TOKEN` (scoped to Workers Scripts and D1 for this account, with an expiry) and `CLOUDFLARE_ACCOUNT_ID`, kept in GitHub Environment secrets with production protected by a required reviewer.

**Local development:**
- `.dev.vars` and `.env.local` are gitignored.
- `.env.example` (placeholders only) is committed.
- gitleaks runs in CI.

## 2.6 Form submission architecture

1. The `/early-access` page loads the Turnstile script with explicit rendering and `action: "early_access"`. **Only this page loads it.**
2. The browser checks the input, then sends `fetch POST /api/early-access` (same origin, so no CORS) with a JSON body: `{fields, turnstileToken, website /*honeypot*/, formVersion}`.
3. The forms Worker processes it in this order:
   - Check method, path, `Content-Type`, size ≤ 10 KB and Origin
   - Honeypot check
   - Schema validation
   - Turnstile Siteverify: secret, token, `remoteip` from `CF-Connecting-IP` (sent, not stored), and an idempotency key. Then check `success`, `hostname` and `action`
   - Clean up the input
   - Write to D1: `UPSERT` on the lower-case email; consent fields updated
   - `ctx.waitUntil(notify)`
   - Return `201 {ok:true}`
4. Error responses: `400 {errors}`, `403`, `413`, `415`, `429`, `503`. **If Siteverify or D1 is unavailable, the request fails (503) rather than appearing to succeed.** A failed notification doesn't fail the submission; it is logged and shows up in a daily count check.
5. **D1 schema:** `early_access_requests` with these columns:
   - `id`, `created_at`, `updated_at`
   - `full_name`, `email` (unique, case-insensitive), `phone`
   - `business_name`, `business_type`, `country`, `employees`, `current_tool`, `message`
   - `consent_policy_version`, `consent_at`
   - `marketing_opt_in`, `marketing_opt_in_at`
   - `source_path`, `form_version`, `status`
   
   No IP address or Turnstile token is stored. The D1 location or jurisdiction setting is decided at G13.
6. **Notification:**
   - Proposed: a Cloudflare Email Routing `send_email` binding to a verified internal address. It is free, but requires Email Routing on the zone, which **conflicts if briznex.com mail is hosted elsewhere** (Q-12).
   - Alternative: a transactional email provider. That is a paid service and needs approval.
7. **Access to leads:** through the Cloudflare dashboard or wrangler only. Limited to named account members with 2FA. A CSV export procedure goes in the runbook. No admin UI at MVP.
8. **Routing:** a more specific route `briznex.com/api/*` for the forms Worker, alongside the site Worker. The precedence between routes and the custom domain must be checked at G12. Fallback: `forms.briznex.com` with a strict CORS allowlist. (`api.` is avoided because it might be wanted for the future app.)

## 2.7 Security and privacy strategy (corrections 7 and 9)

**Headers** (`_headers`, generated per environment):

| Header | Value |
|---|---|
| `Content-Security-Policy` | `default-src 'self'; script-src 'self' 'sha256-…' https://challenges.cloudflare.com https://static.cloudflareinsights.com; frame-src https://challenges.cloudflare.com; connect-src 'self' https://cloudflareinsights.com; img-src 'self' data:; style-src 'self' 'unsafe-inline'; font-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests` |
| `Strict-Transport-Security` | Starts at a short `max-age` and increases to `31536000; includeSubDomains`. `preload` only after confirming every subdomain, including the future app, is HTTPS |
| `X-Content-Type-Options` | `nosniff` |
| `Referrer-Policy` | `strict-origin-when-cross-origin` |
| `Permissions-Policy` | Camera, microphone, geolocation, payment and USB disabled |
| `Cross-Origin-Opener-Policy` | `same-origin` |
| `X-Frame-Options` | `DENY` (for older browsers) |
| `Cache-Control` | `/_next/static/*`: `public, max-age=31536000, immutable`; HTML: revalidated |

**Why CSP needs special handling:**
- A static export can't use per-request nonces.
- Next's App Router puts inline script payloads into each page.
- So a post-build script hashes each page's inline scripts and writes a CSP for each path.
- The CSP is first rolled out as `Report-Only` on staging.
- Turnstile's documented CSP requirements will be checked against this policy at G9.
- **Fallback if per-page hashing proves fragile:** allow `'unsafe-inline'` for scripts only. That would need an ADR and your approval.

**Forms Worker:** POST only; strict schema; no input reflected back; `Cache-Control: no-store`; no personal data in logs.

**Accounts and supply chain:**
- Cloudflare: 2FA required, least-privilege roles, scoped API tokens with expiry.
- GitHub `main` protection: required checks, review required, no force-push. Plus CODEOWNERS.
- GitHub Actions pinned to commit SHAs; workflow permissions default to read-only.
- Dependabot, grouped weekly.
- pnpm minimum release age and install-script allowlist.

**Privacy:**
- Collect only what's needed (section 1.9). Consent records. Retention schedule. Deletion requests handled by email within 30 days.
- The Privacy Policy will disclose: the form data, Cloudflare as hosting and processing provider, Turnstile, Web Analytics (Cloudflare says it uses no cookies or fingerprinting; to be verified) and the notification email.
- To review: Cloudflare's self-serve data processing agreement (DPA) and where data is stored.
- Legal frameworks to check:
  - Nepal Individual Privacy Act 2075 and Regulation 2077
  - GDPR, if EU residents are targeted (the international brand)
  - Nepal's newer Data Act and E-commerce Act, whose applicability needs **counsel review**

## 2.8 SEO architecture

- **Metadata helper:** `buildMetadata({title, description, path, image?, noindex?})` sets:
  - `metadataBase`
  - a title template, `%s | Briznex`
  - the canonical URL
  - Open Graph and Twitter tags
  - `robots` according to the environment
- **Sitemap:** `sitemap.ts` built from the route registry. It includes only indexable, published pages. `lastmod` is included only if it's accurate.
- **robots.txt:** `robots.ts`, depending on the environment (section 2.1).
- **Structured data (JSON-LD) at launch:** `Organization` (Cloudocol Technologies, with Briznex as the brand) and `WebSite` only.
  - `SoftwareApplication` is **left out** until a real offer exists. Without prices or ratings it would make no difference to search results and could imply facts that aren't true.
- **Page content:**
  - one `h1` per page, headings in order
  - descriptive link text
  - alt text on images
  - Open Graph image 1200×630
- **Duplicate URLs:** www, `workers.dev` and trailing-slash variants are handled as in section 2.1.
- **Search Console and Bing Webmaster:** set up after G13. Domain verified with a DNS TXT record.
- **Keywords (Phase 4):** themes such as inventory or business management software for wholesalers and distributors in Nepal. Search volumes need research; none are claimed. "Billing software" keywords only once CAP-08 is eligible.
- **Translation readiness:** `hreflang` and `/ne/` deferred (ADR-013).

## 2.9 Hosting and deployment strategy

**Site Worker configuration** (`wrangler.jsonc`):
- assets only (no `main` script)
- `assets.directory: "./out"`
- `html_handling: "drop-trailing-slash"`
- `not_found_handling: "404-page"`
- environments: `staging` and `production`
- `workers_dev: false` in production

**Domains:**
- `briznex.com` as a custom domain
- `staging.briznex.com` for the staging environment
- `www` redirects with a 301

These all require the **briznex.com zone to be active on Cloudflare**. The registrar and DNS host are Open (Q-10). Moving nameservers is a separate approval, G13(a).

**Release flow:**
- A PR creates a preview, behind Access.
- Merging to `main` deploys to staging, behind Access.
- Production is a manual `workflow_dispatch` that needs GitHub Environment approval.
- The forms Worker is deployed independently, with D1 migrations applied before it.

**Rollback:** `wrangler rollback` to an earlier Worker version. Old static output is also kept as CI build artefacts.

## 2.10 CI/CD strategy (GitHub Actions)

**Steps on every PR:**
1. Install with a frozen lockfile (pnpm and Node pinned)
2. Prettier check
3. ESLint
4. `tsc --noEmit` for each workspace
5. Unit tests: forms Worker validation and Turnstile handling; content checks, including the capability publication rules
6. `next build` for the target environment
7. **Build-output checks:** noindex rules, `SITE_URL`, no secret-like strings in `out/`, a valid sitemap, internal links resolve, `404.html` present
8. Playwright + axe (from Phase 10)
9. Lighthouse CI with performance budgets (from Phase 11). Results are kept as GitHub artefacts, never in LHCI's public temporary storage
10. gitleaks
11. `pnpm audit --prod --audit-level=high` blocks the build
12. Deploy a preview

**Controls:**
- Concurrency groups and minimal permissions.
- Separate path-filtered workflows for `apps/web` and `workers/forms`.

## 2.11 Infrastructure cost estimate (MVP; check current pricing at G12)

| Item | Expected cost |
|---|---|
| Cloudflare Free zone, Workers Static Assets (static requests free and unlimited) | $0 |
| Forms Worker (free plan: 100,000 requests a day) | $0 |
| D1 (free tier, small volume) | $0 (check limits) |
| Turnstile, Web Analytics, Email Routing | $0 |
| Cloudflare Access (Zero Trust Free: up to 50 users) | $0 |
| GitHub Actions (private repo minutes depend on the GitHub plan) | $0 expected (check the organisation's plan) |
| Domain renewal | Existing cost, not known (Q-10) |
| **Total recurring infrastructure** | **$0 a month expected**. Contingency: Workers Paid at $5 a month if limits or features require it |
| Costs outside infrastructure (not approved) | Legal drafting and review; role email inbox if not already in place; transactional email if auto-replies are wanted later |

**No paid service will be introduced without your approval.**

## 2.12 Technical risks and mitigations

| Risk | Mitigation |
|---|---|
| Per-page CSP hashes break after Next upgrades | Generated automatically after the build. Report-Only on staging. Fallback ADR |
| Route precedence between the forms Worker and the site's custom domain | Check on staging; `forms.` subdomain fallback |
| Email Routing conflicts with existing mail on the domain | Decide email hosting first (Q-12); alternative provider |
| Fast-moving Next / TypeScript / ESLint releases | Exact pins, minimum release age, grouped Dependabot updates, upgrade ADRs |
| Staging accidentally indexed | Four layers + CI checks + separate G13(e) approval |
| Leads lost silently | Write to D1 before reporting success, refuse on failure, daily count check |
| Spam or abuse | Turnstile + honeypot + rate limit + Origin check |
| Personal data in logs | Logging that excludes personal fields; tests |
| Cloudflare account access not yet set up | G12 prerequisite (Q-11) |
| Turnstile needs JavaScript | Email fallback; this is accepted |

---

## 8.6 Early-access backend boundary (WP-07; separate approval)

**Endpoint:** `POST https://briznex.com/api/early-access`, a separate Worker on a route, with fallback `forms.briznex.com`.
- JSON body, ≤ 10 KB, `Content-Type: application/json`, same-origin `Origin`.

**Request:**

```json
{ "fullName":"string 2–100", "email":"string ≤254", "businessName":"string 2–150",
  "businessType":"trader|wholesaler|distributor|retailer|importer_exporter|other_trading|other",
  "phone":"E.164-ish ≤20 | null", "challenge":"string ≤500 | null",
  "privacyAcknowledged":true, "marketingOptIn":false,
  "formVersion":"ea-1", "noticeVersion":"privacy-YYYY-MM-DD", "sourcePath":"/ | /early-access",
  "website":"" /* honeypot */, "turnstileToken":"string" }
```

**Responses:**

| Status | Body | Meaning |
|---|---|---|
| 201 | `{ok:true}` | Stored. Duplicates return the same response |
| 400 | `{ok:false, errors:{field:code}}` | Validation failed |
| 403 | | Turnstile or Origin check failed |
| 413 / 415 | | Too large / wrong content type |
| 429 | | Rate limited |
| 503 | | Verification or storage unavailable. **No 2xx unless D1 commit succeeded** |

**Processing order:**
1. Method, path, content-type, size and Origin checks.
2. Honeypot.
3. Schema validation.
4. Turnstile Siteverify: secret; idempotency key; check `success`, `hostname` and `action=early_access`; fail closed.
5. Normalise.
6. D1 transaction.
7. `ctx.waitUntil(notify)`.

**D1 tables:**
- `registrations`: id, created_at, updated_at, full_name, email UNIQUE NOCASE, phone, business_name, business_type, challenge, notice_version, form_version, source_path, notification_status, notification_attempts, status.
- `consent_events`: registration_id, type (privacy_ack | marketing_opt_in | marketing_withdrawn), notice_version, at.
- `repeat_submissions` (D57, minimal): registration_id, at. **No new personal data.** Retention proposal 90 days, **pending privacy review**.

**Duplicate rule (D57):** an existing email means **no update** to personal data or consent. Insert a `repeat_submissions` row; respond 201 identically. Changes require email verification (future feature).

**Rate limiting:** Workers rate-limit binding or a WAF rule, per IP (the IP is used transiently and never stored).

**Notifications:**
- An outbox (`notification_status`), plus a Cron Trigger retry with backoff; after 5 attempts → `stuck`, plus a daily digest.
- Payload: reference, first name, business name and type, time. Never phone, challenge text or email.
- Provider Open (Q-12).

**Retention:** registrations kept 24 months after the last interaction (proposal); spam purged after 30 days; deletion requests met within 30 days; a scheduled purge job. All pending counsel.

**Access control:** named Cloudflare members with 2FA; scoped API tokens; production and staging D1 separate; exports per runbook and deleted after use.

**Monitoring:** Workers Logs with personal data redacted; alerts on a 5xx rate above 2% or on stuck notifications.

**Security tests:** schema fuzzing; oversized and wrong-type bodies; replayed and expired Turnstile tokens; Origin spoofing; rate-limit verification; injection strings stored inertly; log review for personal data; duplicate-overwrite test.

## 8.7 Dependency compatibility matrix

Verified 2026-12-07 against the npm registry and npm bulk advisory API (0 advisories for the set). The 7-day release age is a minimum review threshold, not proof of security.

| Package | Proposed exact | If installed before 2026-12-10 | Released | Licence | Compatibility notes |
|---|---|---|---|---|---|
| Node.js | **24.23.0** (Krypton LTS) | same | 2026-11-30 | MIT | Next needs ≥ 20.9; wrangler needs ≥ 22.12. Node 26.14.0 (Lithium) is now Active LTS; 24 is in maintenance with support to April 2028 and has a longer track record. **Decision: 24, revisit at WP-09** |
| pnpm | **12.26.0** (dist-tag latest) | 12.25.1 | 2026-12-02 | MIT | 12.x since 2026-08-26; pinned via `packageManager`; config keys (`minimumReleaseAge`, `onlyBuiltDependencies`) to be checked against the pnpm 12 docs |
| next | **16.5.0** | 16.4.6 | 2026-12-02 | MIT | Static export (`output:'export'`); React ^19; no `next lint` in 16, so run the ESLint CLI |
| react / react-dom | **19.3.1** | same | 2026-10-14 | MIT | Satisfies Next's peer range |
| typescript | **6.0.3** | same | 2026-04-16 | Apache-2.0 | **7.0.2 excluded:** eslint-config-next 16.5.0 and typescript-eslint 8.74.0 require < 6.1.0 |
| eslint | **9.39.5** | same | 2026-07-10 | MIT | **10.x excluded:** eslint-plugin-react 7.37.5, -import 2.32.0 and -jsx-a11y 6.10.2 support ≤ 9 |
| eslint-config-next | **16.5.0** | 16.4.6 | 2026-12-02 | MIT | Brings typescript-eslint ^8.56 (resolves 8.74.0), jsx-a11y, react-hooks |
| tailwindcss / @tailwindcss/postcss | **4.3.5** | same | 2026-11-06 | MIT | v4 `@theme`; PostCSS plugin for Next |
| prettier / prettier-plugin-tailwindcss | **3.10.2** / **0.8.1** | 3.10.1 / 0.8.1 | 2026-12-03 / 07-15 | MIT | Development only |
| @types/react / @types/react-dom / @types/node | **19.3.3** / **19.3.0** / **24.19.4** | same | 2026-11-25 / 09-09 / 11-25 | MIT | @types/node major matches Node 24 |
| **Not installed** | lucide-react (4 inline SVG icons are enough), zod, UI kits, animation libraries, analytics SDKs | | | | Fewer dependencies |
| Deferred to WP-07/08/09 | wrangler 4.171.0+, @playwright/test 1.65.x, @axe-core/playwright 4.14.1 (MPL-2.0, development only), @lhci/cli 0.16.1 | | | | Revalidated when that work package starts |

**Hosting compatibility:**
- Next static export emits `out/` with `404.html`.
- Workers Static Assets serves it with `html_handling: "drop-trailing-slash"` and `not_found_handling: "404-page"`, and `_headers` and `_redirects` are supported (Cloudflare docs, checked in Phase 2).
- Requests for static assets are free and unlimited.
- `next/image` is used with `unoptimized: true` (there are no raster images in M1).

**Install-day procedure (WP-01):**
1. Re-run version and age checks and the advisory check.
2. Read the Next 16.5 and pnpm 12 changelogs.
3. `pnpm install` from exact versions; commit the lockfile.
4. `pnpm audit --prod` must be clean.

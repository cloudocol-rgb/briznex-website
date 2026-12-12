---
title: Decision register
status: approved-preliminary
version: 1.0
owner: Briznex product owner (Cloudocol Technologies)
approval_gate: all
last_reviewed: 2026-12-07
sources: All phases (chronological; later entries supersede earlier ones)
---

# Decision register

> This document was consolidated in WP-01 from the approved planning records (Phases 0–8 and the UX/WCAG revisions). Later decisions supersede earlier text: where this file and `docs/08-decision-register.md` disagree, the decision register wins; where values disagree with `apps/web/src/styles/tokens.css`, the code wins and this file must be corrected in the same pull request.

# Consolidated decision register

| ID | Decision | Status |
|---|---|---|
| D1 | Next.js static export | Approved (preliminary) |
| D2 | Separate Cloudflare Worker + Turnstile for lead capture | Preferred. Implementation pending approval |
| D3 | TypeScript 6.0.x / ESLint 9.39.x, rechecked before installation | Conditionally approved |
| D4 | pnpm | Approved (preliminary) |
| D5 | Inter (provisional) | Preferred. Final decision at G5 |
| D6 | Cloudflare Web Analytics | Preferred, subject to privacy review |
| D7 | Primary CTA "Get Early Access" | Proposed primary CTA |
| D8 | Workers Static Assets | Approved (preliminary) |
| D9 | Cloudflare Access for staging and previews, plus noindex controls | Approved (preliminary) |
| D10 | English first, ready for translation; Nepal/South Asia first, international brand | Approved (preliminary) |
| D11 | Primary segment: B2B trading (wholesalers, distributors, traders), small to mid-sized, Nepal first | **Proposed** |
| D12 | Positioning: business management platform with inventory as the starting point | **Proposed** |
| D13 | Capability readiness scale and publication rules, checked at build time | **Proposed** |
| D14 | Lead storage in D1 + internal email notification; 24-month retention | **Proposed** (needs legal review) |
| D15 | Forms Worker on a same-origin `/api/*` route; fallback `forms.` subdomain | **Proposed** |
| D16 | No contact form at MVP; email only | **Proposed** |
| D17 | URL set and no-trailing-slash convention (section 3.5) | **Proposed** |
| D18 | Single Solutions page at launch | **Proposed** |
| D19 | Node 24 LTS (22 LTS as fallback) | **Proposed** |
| D20 | Inter self-hosted through `next/font/local` | **Proposed** |
| D21 | CSP using per-page hashes | **Proposed** |
| D22 | Workspace layout: `apps/web` + `workers/forms` | **Proposed** |
| D23 | Release flow: PR preview → staging on `main` → manual production approval | **Proposed** |
| D24 | Structured data: Organization + WebSite only at launch | **Proposed** |
| D25 | pnpm minimum release age of 7 days; install-script allowlist | **Proposed** |
| D26 | Canonical phase numbering 0–14 with gates G0–G14 | **Proposed** |
| D27 | Separate approvals at G13 for DNS, deployment, form, analytics and indexing | **Proposed** |


# Updated decision register (changes and additions)

D1–D27 stand as recorded unless changed below.

| ID | Decision | Status |
|---|---|---|
| D7 | Primary CTA "Get Early Access"; secondary "Explore Briznex" (links to `/features`) | **Approved** |
| D11 | Primary audience: traders, wholesalers, distributors, trading-focused SMEs. Nepal first, international later. Retail and import/export secondary | **Approved** |
| D14 | Lead storage in D1 + notification. Adds an outbox with retries; retention pending legal review | Proposed (revised) |
| D28 | Pre-launch status communicated at site level; internal readiness labels not shown publicly | **Approved** |
| D29 | Billing and invoicing claims excluded until requirements, implementation and compliance are confirmed | **Approved** |
| D30 | Early-access offer terms and the "don't promise" list | **Approved** |
| D31 | Form: 4 required + 2 optional fields; privacy acknowledgement and marketing consent kept separate | **Approved** |
| D32 | "Run smarter. Grow further." provisional; used as a sign-off; clearance pending | Approved for exploration |
| D33 | Homepage messaging: Direction 1 (Control and visibility) with Direction 2's tone and the tagline as sign-off | Proposed |
| D34 | British English spelling | Proposed |
| D35 | Terminology standards ("stock" in everyday copy, "inventory" for category/SEO, no regional jargon) | Proposed |
| D36 | Legal basis model (notice + affirmative act for Nepal; legitimate interests for GDPR; marketing by separate opt-in) | Proposed; **counsel must confirm** |
| D37 | Registration communications vs marketing: scope as defined in section 4.24 | Proposed; counsel must confirm |
| D38 | Notification outbox + Cron retry + daily digest; registration preserved if email fails | Proposed |
| D39 | Minimal personal data in notification emails | Proposed |
| D40 | Duplicate-registration rules; an unticked box is not a withdrawal | Proposed |
| D41 | Visual direction A (Premium Minimal) with B's readability; C's object colours reserved for later | Proposed |
| D42 | Accent colour decided in Phase 7: indigo vs one alternative | Proposed |
| D43 | Light theme at launch; dark-theme tokens defined but shipped later | Proposed |
| D44 | Three-tier token structure (primitive / semantic / component) | Proposed |
| D45 | Claims register with build-time enforcement | Proposed |
| D46 | Documentation architecture (01–09 + README + `adr/`) | Proposed; creating it needs approval |
| D47 | No photography at launch (no spend); documentary photography to be considered later | Proposed |
| D48 | Seven-day package age is a **minimum review threshold, not proof of security** (ADR-005 wording updated) | **Approved** |
| D49 | Dependencies revalidated against official registries and documentation, plus advisories, immediately before G8 | **Approved** |
| D50 | Concept visuals limited to labelled single-object schematics; no full dashboards | Proposed |
| D51 | Keyword priorities are hypotheses; validate before Phase 9 | Proposed |
| D52 | Phase 6 output format and scope (see below) | Proposed |


## Decision register: Phase 6 updates

| ID | Decision | Status |
|---|---|---|
| D5 | Inter (provisional) | Approved, provisional |
| D32 | Tagline "Run smarter. Grow further." | Approved, provisional |
| D33 | Messaging direction: control and visibility | **Approved** |
| D34 | British English | **Approved** |
| D41 | Direction A Premium Minimal + B's readability and form presentation; C's colour-per-object reserved for the app | **Approved** |
| D42 | Accent colour | Open (Phase 7) |
| D53 | Homepage order: Hero, Challenges, Product direction, Segments, Approach, About, FAQ, Early access (8 sections + header and footer). The concept preview is part of a section, not a section of its own | Proposed |
| D54 | Headline: keep "Clear control of your products and stock." Test "Know your stock. Own your operations." (or "…Run your business with clarity.") in Phase 7 | Proposed |
| D55 | Early-access form embedded inline on Home (header CTA scrolls to it); /early-access keeps the same form for other pages | Proposed |
| D56 | Recommended composition: Concept A Editorial Minimal, using B's per-capability schematics in S3. B's hero frame is held back until verified screenshots exist | Proposed |
| D57 | Duplicate policy revised (**supersedes D40**): an unverified repeat submission never changes stored personal details or consent. It's logged as a repeat-submission event; changes need confirmation from the email on record. The visitor sees the same confirmation as a new registration. Subject to legal review | Proposed |
| D58 | Business type is a native select; required fields aren't individually marked; optional fields labelled "(optional)" with an intro line | Proposed |
| D59 | Wireframes are a standalone artifact, not the canvas type, so no data can be transmitted or persisted | Recorded |
| D60 | Phase 7 scope (see the reply) | Proposed |


## Decision register: Phase 7 updates

| ID | Decision | Status |
|---|---|---|
| D5 | Inter typography | **Approved** |
| D42 | Accent: Deep Emerald #146B52 (hover #0F5843, tint #E8F4EF, on-ink #5FC9A3); success moved to yellow-green #2B7A0B | Proposed |
| D53 | Eight-section homepage | **Approved** |
| D54 | Final headline: "Clear control of your products and stock." (30/35); "Know your stock. Run your business with clarity." kept for campaigns | Proposed |
| D55 | Inline homepage form + separate /early-access page, sharing one form component | **Approved** |
| D56 | Concept A Editorial Minimal + B's product sketches, combined into one annotated concept sheet (zones A, B, C) | **Approved** (sheet treatment proposed) |
| D57 | Duplicate policy in principle. Any repeat-submission log must be minimal (reference and timestamp only) with a short retention period set at privacy review | Approved in principle; privacy review pending |
| D61 | Provisional identity: wordmark W1 (lowercase Inter 680, level bar replaces the i's dot) + symbol S1 "level b"; clear space 1 x-height; minimum sizes 96 px (lockup), 72 px (wordmark), 16 px (symbol) | Proposed; trademark search and designer refinement required |
| D62 | Brand motifs: level field (hero pattern), dot-grid concept sheet, one ink band | Proposed |
| D63 | Type scale: H1 31→48 (inner pages 30→42), H2 24→32, H3 17, lede 17→19, body 16→17, minimum 13; weights 400/500/600/620/640/660/680 | Proposed |
| D64 | Layout tokens: section padding 48/72/96; container 1200 with 20/32/40 gutters; 12-column grid ≥1024; radius 6/8/12; one elevation level | Proposed |
| D65 | Single component per purpose: Disclosure shared by the FAQ and mobile offer terms; one Field wrapper for input, select and textarea; one Button with 3 variants | Proposed |
| D66 | Mobile offer terms: one visible sentence plus a disclosure; concept zone B hidden below 560 px | Proposed |
| D67 | Checkbox 24 px; inputs 48 px; buttons 44/48; menu rows 52; FAQ rows 56 | Proposed |


## 8.0 Authoritative decisions and supersessions

**Authoritative (product owner, Phase 8 brief):**
- Briznex · https://briznex.com · Cloudocol Technologies · Business Management Software
- Direction A Premium Minimal · **Precision Indigo #4650B3**
- Inter · headline "Clear control of your products and stock." · tagline "Run smarter. Grow further."
- CTAs "Get Early Access" / "Explore Briznex"
- Editorial Minimal homepage with conceptual illustrations · eight sections · British English
- Lowercase wordmark and level-b symbol (provisional)
- Early-access page and inline form approved at design level

**Superseded:**

| Superseded item | Replaced by |
|---|---|
| D42 Deep Emerald #146B52 (and hover #0F5843, tint #E8F4EF, on-dark #5FC9A3) | D68 Precision Indigo scale |
| Success #2B7A0B (introduced to separate success from Emerald) | Success #16803D |
| Phase 7 neutral scale (#0C0D10 ink, #F6F7F9 paper, #DCDFE5 border, #8A909E input, #515765 body) | Neutral scale in 8.2 (#151A2D, #F7F8FC, #E2E5EB, #8A92A3, #475467) |
| Phase 7 "Colour comparison" view and its scoring | "Colour system" view; no further colour selection |
| D61 colour treatments (emerald symbol, light-accent bar) | 8.1 treatments (Indigo tile; reversed tile on dark; Indigo 300 bar on dark) |
| Phase 7 claim "emerald strongest on dark" | Indigo 600 is **not** usable on dark (2.51:1); Indigo 300 is |
| Indigo icons on offer checks and the info note | Neutral icons; brand colour reserved for actions, selection, focus and brand marks |


## 8.10 Decision register: Phase 8 updates

| ID | Decision | Status |
|---|---|---|
| D68 | Primary brand colour Precision Indigo #4650B3 (Indigo 600, fixed) with the supplied 50–950 scale (no adjustment needed) | **Approved** (product owner); supersedes D42 |
| D69 | Neutral foundations: fg #151A2D, fg-secondary #475467 (new), fg-muted #667085, canvas #F7F8FC, surface #FFFFFF, line #E2E5EB, line-input #8A92A3 (new), dark #151A2D | Proposed (validated) |
| D70 | Semantic colours: success #16803D, warning #B45309 (text #92400E), error #B42318 (strong #912018), info #2563EB (reserved) | Proposed (validated); supersedes the #2B7A0B success colour |
| D71 | On dark surfaces: Indigo 300 for brand, link and focus; Indigo 600 only as a fill with white content | Proposed |
| D72 | Brand colour scope: actions, selection, focus, brand marks, 2 hero bars; not headings, sections or general icons | Proposed |
| D73 | Identity treatments 8.1, including the reversed tile on dark and the small favicon variant at 16–24 px | Proposed; supersedes D61 colour treatments |
| D74 | Production wordmark as outlined SVG (F-01) | Proposed |
| D75 | Tailwind v4 token structure 8.2 (`--color-*: initial`; primitive `@theme`; semantic `@theme inline`; component custom properties) | Proposed |
| D76 | Only two client components (MobileMenu, EarlyAccessForm) | Proposed |
| D77 | `EarlyAccessForm availability="closed"` in production until WP-07 is verified; no form element rendered when closed | Proposed |
| D78 | Exact versions 8.7; Node 24.23.0; pnpm 12.26.0; no lucide-react | Proposed |
| D79 | M1 = `/`, `/early-access`, `/404`; M2 = remaining pages | Proposed |
| D80 | Phase 8 is the final specification phase; development follows WP-01 to WP-09 | **Approved** |


## Decision register updates

| ID | Decision | Status |
|---|---|---|
| D81 | border.input = #81899B (3.51 on white, 3.31 on #F7F8FC); supersedes #8A92A3 for control boundaries; dividers stay #E2E5EB | Proposed (validated) |
| D82 | Type scale: display 34→56 (lh 1.05, 650, −0.032em); title 32→46; H2 26→36 (1.12); H3 18→20 (1.3); lede 17→18; body 16 (1.65); nav and labels 15; supporting 13–14 | Proposed (supersedes the 8.2 sizes) |
| D83 | Header 60 px mobile / 72 px desktop; lockup 30 px symbol + 23 px wordmark; nav gap 32; header CTA 44 px; html scroll-padding-top 88 px | Proposed |
| D84 | Hero visual = keyed concept illustration of physical objects (cards, shelf, level bars) with legend A/B/C; replaces LevelField | Proposed |
| D85 | S3 concept = finished cards with sample product names (no quantities, prices or metrics), tagged "Illustrative concept · sample content" | Proposed |
| D86 | Sections 48 / 64 / 80 px (short sections 64 on desktop); hero 36/48 · 56/64 · 72/80 | Proposed |
| D87 | Segments: glyph + hairline column dividers + one distinct problem each | Proposed |
| D88 | Offer consolidated to three statements; fine print removed; optional phone and note in a native disclosure that auto-opens on error | Proposed |
| D89 | Status live region (role="status") for busy and submitted states; `required` attribute on required controls | Proposed |
| D90 | Closed-registration panel design (launch default) | Proposed |

## Final UX round and WP-01/WP-02 decisions (2026-12-07)

| ID | Decision | Status |
|---|---|---|
| D91 | Hero lede: "Briznex is business management software being built to help traders, wholesalers and distributors manage products, organise inventory and understand stock levels in one place." (Owner's proposal, adapted to keep the category phrase, CL-01) | Proposed; copy approval needed |
| D92 | Hero illustration labels: A/B/C tags beside each object from 640 px; compact keys plus the legend below 640 px | Approved in principle |
| D93 | Stock-level bars are explicitly illustrative ("(illustrative)", "Bars are illustrative only, not stock data"); no fictional quantities without approval | Proposed |
| D94 | Checkbox: native input with `appearance:none` and explicit states (unchecked, hover, checked, focus-visible, disabled, error); forced colours fall back to the native control; marketing consent unchecked by default | Proposed (implemented in WP-02) |
| D95 | Secondary button border uses `line-input` #81899B (3.51:1); hover: `line-strong` + canvas background | Proposed (implemented) |
| D96 | Email field label "Email address" (was "Work email"); same field and validation | Proposed; copy approval needed |
| D97 | Optional disclosure label "Add optional business information" | Proposed |
| D98 | Internal `*.preview.tsx` routes are included only outside production via `pageExtensions` | Implemented (WP-02) |
| D99 | Install-day rule applied on 2026-12-07: next and eslint-config-next 16.4.6, prettier 3.10.1, pnpm 12.25.1 (newer releases were younger than 7 days). Node 24.23.0 | Implemented (WP-01) |
| D100 | Tests run on Node's built-in test runner with type stripping (no test framework dependency) | Implemented (WP-01) |

## WP-03 and WP-04 decisions (2026-12-07)

| ID | Decision | Status |
|---|---|---|
| D91 | Hero description (see above) | **Approved** (owner, WP-03/04 brief) |
| D96 | "Email address" label; personal email providers are valid | **Approved** |
| D97 | "Add optional business information" disclosure label | **Approved** |
| D101 | Until WP-06, nav and footer "Features", "Solutions" and "About" link to homepage sections `#product`, `#solutions` and `#about`; "Contact" is withheld | Implemented |
| D102 | Primary CTA → `/#early-access` (closed-registration panel); secondary CTA → `/#product` until WP-05/WP-06 | Implemented |
| D103 | Footer suppresses the Legal group and copyright line until counsel-approved documents and the verified legal name exist | Implemented |
| D104 | Homepage early-access section renders a closed panel: no form, no button, no data collection | Implemented |
| D105 | Compact header CTA hidden below 360 px | Implemented |
| D106 | Outline colour set on interactive elements before focus (no fade from currentColor) | Implemented |
| D107 | Post-build internal-link check (`scripts/check-links.ts`) is part of `pnpm build` | Implemented |
| D108 | Homepage copy in `content/home.ts` with claim IDs; tests assert publishability | Implemented |

## WP-05 and WP-06 (2026-12-07)

| ID | Decision | Status |
|---|---|---|
| D109 | One registration state (`config/registration.ts`). Closed: "Learn about early access" / "Early-access registration opens later." Open: "Get Early Access" / "Free to register. No obligation." Every CTA and status line reads it | Implemented (owner brief); supersedes the fixed "Get Early Access" label of D7 while closed |
| D110 | `/early-access` in production renders the closed panel (`#register`) with no form, inputs or submit button | Implemented |
| D111 | The registration form exists only as test-only UI at `/early-access/test-form`, isolated at build time (`*.preview.tsx`, ADR-019). The production output guard rejects forms, test markers, preview routes and open registration | Implemented |
| D112 | Navigation: header Features · Solutions · About + registration CTA; footer Product (Features, Solutions, Early access) and Company (About); no Contact, Legal or Pricing links until approved | Implemented; supersedes D101–D103 interim anchors |
| D113 | SEO: title template "%s \| Briznex"; per-page titles from 4.11 ("Early access" rather than "Get early access" while closed); canonical and Open Graph per page; sitemap lists public routes only; robots.txt references the sitemap in production only | Implemented |
| D114 | Custom 404: noindex, follow; home action plus recovery links | Implemented |
| D115 | `/features` reuses the concept cards as separate labelled figures (A/B/C); the inventory table uses fixed layout and never scrolls inside `role="img"` | Implemented |
| D116 | Global wrapping: `body { overflow-wrap: break-word }`; grid children `min-width: 0` | Implemented (closes R-19) |
| D117 | Choosing a mobile-menu link moves focus to `<main>` | Implemented |
| D118 | Default meta description ends "Early-access registration opens later." | Implemented |
| D119 | `/about` publishes only approved facts: vision, Cloudocol relationship, Nepal first, international vision, principles, pre-launch status | Implemented |
| D120 | `/solutions` is one route; each segment has its own situation plus four labelled rows (product information, stock visibility, where Briznex starts, what we want to learn) | Implemented |
| D121 | Contact, Privacy, Terms and Pricing pages stay deferred (B-01 to B-03) | Recorded |

## WP-07A (2026-12-07)

| ID | Decision | Status |
|---|---|---|
| D122 | Registration service is a separate workspace package (`apps/registration`): a Cloudflare Worker with D1, Turnstile and Rate Limiting bindings, and a Cron Trigger. WP-07 is split into 07A (local), 07B (remote infrastructure) and 07C (staging acceptance) | Implemented (07A); 07B/07C need approval |
| D123 | Duplicate key = email trimmed, NFC-normalised and lower-cased. No dot or +tag stripping or other provider-alias rules. Enforced by a UNIQUE constraint plus ON CONFLICT DO NOTHING in one atomic batch | Implemented |
| D124 | Repeat submissions are not logged or stored (supersedes the `repeat_submissions` table proposed in 8.6/D57). Response identical to a new registration | Implemented |
| D125 | Notifications use a D1 transactional outbox, leased claims, capped exponential backoff with jitter, a `failed` state, a Cron retry every 5 minutes and an immediate `waitUntil` attempt. No separate queue at this volume. Minimal content | Implemented (simulated provider only) |
| D126 | API contract v1 at `POST /api/v1/early-access/registrations`: 202 for new and repeat registrations; 400 / 403 / 404 / 405 / 413 / 415 / 429 / 503 as in doc 15 §3; closed registration answered as 403 before the body is read | Implemented |
| D127 | Turnstile via a provider abstraction. Live adapter: Siteverify with idempotency key, hostname, action and age checks, 5 s timeout plus one retry, fail closed; the visitor IP is not sent. Simulated adapter: local only, refused elsewhere | Implemented |
| D128 | Rate limiting: per-client binding (SHA-256 of IP, never raw) plus an endpoint ceiling. Approximate per location; Turnstile is the primary control; in-memory limiter for unit tests only | Implemented |
| D129 | Retention purge (Cron) and erasure by email implemented with **provisional** periods; final values await the privacy review | Implemented (provisional) |
| D130 | Environment isolation: separate databases, namespaces and origins; `check-config` refuses shared resources and placeholder IDs. Production fails closed until privacy decisions are approved and a real provider is configured | Implemented |
| D131 | Tests run the real migrations on Node's built-in SQLite through a D1-compatible adapter, plus a workerd runtime smoke test with local D1. No test framework dependency added | Implemented |
| D132 | Dependencies: wrangler 4.169.1 (dev only; ≥ 7 days old); esbuild and workerd install scripts approved (`allowBuilds`); override `miniflare>ws` 8.23.0 for GHSA-37g9-w4hg-h9qr (high, local only) | Implemented |
| D133 | The test form may call the local service only when a development build sets `NEXT_PUBLIC_REGISTRATION_API_URL`; production builds fail if it is set | Implemented |
| D134 | WCAG reporting uses evidence categories (Automated, Manual, Partial, Not Tested, Not Applicable, Failure) in `14-wcag-evidence-register.md`; earlier Pass totals are withdrawn | Implemented |

## WP-07B (2026-12-07)

| ID | Decision | Status |
|---|---|---|
| D135 | Email duplicate key: trim, NFC, domain lower-cased and IDNA ASCII; **local part kept exactly**; no alias or NFKC folding. Supersedes the case-folding part of D123 | Implemented |
| D136 | Protected staging: website Worker `briznex-web-staging` on `workers.dev` behind Cloudflare Access; registration Worker `briznex-registration-staging` with no public URL (service binding only); D1 `briznex-leads-staging`, no jurisdiction, location hint `apac`; no briznex.com DNS needed | Prepared; not provisioned |
| D137 | Gateway Worker validates the Access application token on every request (`run_worker_first`), adds noindex and no-store headers, forwards only `/api/v1/early-access/*`, and fails closed when unconfigured | Implemented and tested; not deployed |
| D138 | Notification delivery is at-least-once. Leases prevent concurrent processing only; the stable outbox ID is the provider idempotency key; recording failures are retried after lease expiry | Implemented |
| D139 | IPv6 rate-limit keys use the /64 prefix; rate limits are documented as approximate, per location and not global; the hashed key is pseudonymous and never stored | Implemented |
| D140 | `REPLACE_WITH_` placeholders fail closed at runtime and block deploy readiness; `check-config` refuses any production deployment | Implemented |
| D141 | Secrets are set only during an authorised deployment (`wrangler secret put` deploys immediately); `TURNSTILE_SECRET_KEY` declared in `secrets.required` | Recorded |
| D142 | Remote provisioning waits for confirmed company account access via a scoped, short-lived API token (D1 Edit, Turnstile Edit, Access Edit, Workers Scripts **Read**), supplied through environment secrets, never chat | Recorded; awaiting product owner |

## WP-07B provisioning attempt (2026-12-07)

| ID | Decision | Status |
|---|---|---|
| D143 | Remote provisioning not started: account ownership not confirmed, no credentials in this environment, Cloudflare API blocked by the network policy. Operator procedure (doc 17 §13) lets the product owner run it locally or in the dashboard | Recorded |
| D144 | Synthetic constraint-check scripts (`staging-constraint-check.sql`, `staging-unique-violation.sql`) added and verified against local D1 | Implemented |

## Deployment readiness (2026-12-07)

| ID | Decision | Status |
|---|---|---|
| D145 | Production website = existing Worker `briznex-website`, static assets only (`apps/web/wrangler.jsonc`: `./out`, `404-page`, `drop-trailing-slash`); no script, bindings, secrets, triggers or routes; `workers_dev` and `preview_urls` false | Prepared; not deployed |
| D146 | Production deploys only through `pnpm release:production` (build → verify → readiness → pinned Wrangler with explicit configuration); dashboard deploy command `pnpm release:production`; build command empty; preview builds disabled | Prepared |
| D147 | Release authorisation is two-part: a committed `release/production-release.json` naming the approved commit, approver and reference, plus `BRIZNEX_RELEASE_COMMIT` in the deploy environment. Committed state: not authorised | Implemented |
| D148 | Production builds refuse a missing or non-production environment, a non-`briznex.com` URL, a registration API URL and open registration; a manifest ties the export to its commit and content | Implemented |
| D149 | Wrangler 4.169.1 is a website dev dependency (deduplicated with the registration package); `npx wrangler` is not used | Implemented |
| D150 | Separation of production website, staging website and registration service (ADR-022) | Accepted |

## WP-08A (2026-12-07)

| ID | Decision | Status |
|---|---|---|
| D151 | Release authorisation reviewed: no circular hash. The approved source commit X plus a release commit Y that changes only the release file, plus `BRIZNEX_RELEASE_COMMIT=X`. Verified with real-git tests and a local authorised-path dry-run | Verified |
| D152 | Security headers generated per build (`_headers`): hash-based CSP without `'unsafe-inline'`, nosniff, Referrer-Policy, Permissions-Policy, `X-Frame-Options: DENY`, COOP, immutable static caching; noindex outside production. HSTS deferred to the custom domain (WP-09) | Implemented |
| D153 | Favicon set from the provisional symbol (16 px small variant, 32 px standard, SVG, 180 px Apple icon); provisional until B-04 | Implemented |
| D154 | Inter served as a Latin subset (117 KB) with a coverage check; the unmodified OFL original kept for provenance | Implemented |
| D155 | Wordmark uses a real "i" with its dot clipped (WCAG 2.5.3), visually identical | Implemented |
| D156 | Inventory concept table hides the category column below 640 px | Implemented |
| D157 | QA tooling (Lighthouse, axe-core, fonttools) is not added to the repository; `qa/wp08a-audit.mjs` documents the reproducible audit | Recorded |
| D158 | The `minimatch` 11.0.10 override is deferred until it passes the 7-day policy (from 2026-12-07 19:39 UTC) | Recorded |

## Protected staging deployment preparation (2026-12-08)

| ID | Decision | Status |
|---|---|---|
| D159 | Staging is tied to `briznex-web-staging.cloudocol-4b6.workers.dev` (subdomain supplied by the product owner; not verifiable from this environment) | Configured |
| D160 | Registration open in protected staging only, for WP-07C with synthetic data; production stays closed (`check-config`) | Configured |
| D161 | Real Turnstile widget in the staging test form, only when a non-production build sets `NEXT_PUBLIC_TURNSTILE_SITE_KEY`; single-use tokens reset after each submission | Implemented; locally verified with a stand-in script |
| D162 | Non-production CSP allows `https://challenges.cloudflare.com` (script and frame); production CSP unchanged, and production builds and releases fail on any Turnstile key, allowance or reference | Implemented |
| D163 | Gateway sets baseline security headers on every response; its own responses use `default-src 'none'` | Implemented |
| D164 | The first registration deploy uploads the Turnstile secret with `wrangler deploy --secrets-file` (temporary file outside the repository, deleted afterwards) instead of a separately deploying `secret put` | Recorded |
| D165 | Remote staging operations run on the product owner's computer (doc 20 §4) because this environment cannot reach Cloudflare | Recorded |
| D166 | Protected staging runs through manual GitHub Actions workflows (`workflow_dispatch` only), because the product owner cannot use a custom Claude cloud environment. Doc 20 §4 stays valid as the manual fallback (doc 21) | Recorded; supersedes D165 as the primary route |
| D167 | Provisioning (D1 only) and deployment are separate workflows, GitHub environments (`staging-provision`, `staging`) and Cloudflare tokens (D1 Edit; Workers Scripts Edit + D1 Read, used only to verify that the deployed database ID belongs to `briznex-leads-staging` in the selected account). Provisioning checks also run in a separate job without secrets, and both workflows require the approved full commit SHA. Turnstile and Access stay dashboard steps, so neither token has Access, Turnstile, zone or DNS rights | Proposed |
| D168 | Non-secret staging identifiers are GitHub environment variables, applied inside the runner only. The deployed configuration is the approved full commit SHA (must equal the branch head) plus those identifiers, both recorded in the run summary | Proposed |
| D169 | `protected` mode verifies, before any upload, that every unauthenticated probe redirects to the configured team's Access login (and to the AUD where `kid` is present). `bootstrap` mode refuses Access values and must yield only the fail-closed 503 | Proposed |
| D170 | Environment protection (required reviewers, deployment-branch rule, environment secrets) is relied on because the repository is public, where these are free; a guard variable is a configuration check only (it stops runs when the environment is missing; it does not prove reviewers or branch rules are enabled). *Prevent self-review* stays off while the product owner is both initiator and sole reviewer | Proposed |
| D171 | Staging uses HTTP Basic authentication in the `briznex-web-staging` gateway instead of Cloudflare Access/Zero Trust (product-owner decision, 2026-12-08). Every request, including assets and the registration API, is authenticated before anything is served (ADR-023) | **Approved** (product owner); supersedes D136's Access requirement and D169 |
| D172 | Staging credentials exist only as GitHub `staging` environment secrets and Cloudflare Worker secrets (`STAGING_AUTH_USERNAME`, `STAGING_AUTH_PASSWORD`), uploaded in the same version as the code; never vars, repository files, build output or logs. Password 32–256 characters, random, not containing the username | Implemented (not deployed) |
| D173 | The gateway fails closed with a generic 503 (no sign-in prompt) when credentials, the rate limiter or a binding is missing or weak; plain HTTP is redirected to HTTPS without a prompt | Implemented (not deployed) |
| D174 | Every request is rate-limited per client IP (Workers rate-limit binding `AUTH_RATE_LIMITER`, 120/60 s, namespace 1103) before credentials are checked; over the limit even the correct password receives 429 | Implemented (not deployed) |
| D175 | Deployments set `STAGING_BUILD` to the source commit; the gateway returns it as `X-Staging-Build` only after sign-in. Hosted checks wait for that exact build with at most 12 probes 10 s apart (capped at 30), then run every acceptance check once | Implemented (not deployed) |
| D176 | The deploy workflow drops the bootstrap/protected modes and Access variables, and now runs the full signed-in hosted checks after every deployment | Implemented (not deployed) |
| D177 | WP-07C hosted rate-limit check (14 back-to-back requests, all 400) investigated: the registration Worker checks both limiters before reading or validating the body, so every 400 means `limit()` returned success; the client key is per IP and survives the service binding. Cloudflare documents the binding as approximate and eventually consistent per location ("a burst … can result in more than [limit] calls … returning success"). Classified as an over-deterministic hosted test, not proven to be an implementation defect; replaced by a bounded, paced probe (`rate-limit-probe.ts`) that accepts only the Worker's own 429 (`rate_limited`, `Retry-After: 60`). **Not resolved:** the paced probe has not run against the hosted Worker (R-57) | Recorded; issue open |
| D178 | Staging becomes a **public preview** of the informational website (product-owner decision, 2026-12-08): `briznex-web-staging` is an assets-only Worker on workers.dev with no sign-in, no Worker script, no bindings and no secrets; the registration API is not forwarded; registration stays closed. Public builds (staging and production) exclude internal routes (design system, test form), the registration API URL and Turnstile; only `development`/`preview` builds contain them (ADR-024) | **Approved** (product owner); supersedes D171–D176 and the Access/gateway parts of D136–D137 |
| D179 | The staging deploy workflow deploys only `briznex-web-staging` (static assets) and runs public hosted checks after a bounded wait for `X-Staging-Build` (set in `_headers` by the staging build). It needs only `CLOUDFLARE_DEPLOY_TOKEN` (Workers Scripts Edit) and `CLOUDFLARE_ACCOUNT_ID`; the registration Worker, D1 and Turnstile are preserved but not deployed by it | Implemented (not deployed) |
| D180 | **V3 reference-led redesign** implemented across Home, Features, Solutions, About, Early access and 404 (product-owner approval, 2026-12-08). Ruled bands with container rails; Inter 400/500/600; two-tone indigo headings used selectively (home: capabilities, showcase, closing); a near-black interactive product showcase as the centrepiece; workflow and connected-information sections consolidated into one stepped diagram; business illustrations redrawn as one set of line elevations; company dot pattern dropped; outlined footer wordmark. The hero keeps the approved concept illustration (product-owner instruction). The navigation bar and its tokens are unchanged and verified pixel-identical against the approved baseline at seven widths, menu open and closed | **Approved** (product owner); implemented, not deployed |
| D181 | Illustrative product previews use one synthetic sample data set (`content/sample-data.ts`; status rule 0 = out of stock, under 40 = low) and are disclosed as illustrative previews with sample data; this supersedes D85/D93 (no quantities) for the redesigned pages | **Approved** (V3 brief: "realistic synthetic data") |
| D182 | A third client component, `marketing/Tabs` (WAI-ARIA tabs for the showcase, panels rendered on the server), joins MobileMenu and the test-only form (amends D76). No new dependencies | Implemented |
| D183 | **Positioning:** Briznex is *trade operations management software for importers, exporters, wholesalers, distributors and B2B trading businesses*. Homepage headline "Manage your trade operations in one place." and the approved supporting line. https://www.briznex.com (public landing page only) is the product and functional reference | **Approved** (product owner, 2026-12-09); supersedes D11 (audience), D33 (messaging) and the "business management software" category |
| D184 | **Four product pillars:** Trade operations (proforma invoices, production and order tracking, supplier and delivery coordination); Payments and financial operations (payments, post-dated cheques, expenses, bank statement matching); VAT and tax records (VAT registers, tax records, reports within the verified scope); Business control and confidentiality (role-based access, Owner/Accountant/Staff, Owner's Vault). New claims CL-13 to CL-16, intent wording only. Capabilities are grouped by business value, not one section per module | **Approved**; supersedes D29 for proforma invoices, payments, cheques, bank matching and VAT records only. Sales billing, complete accounting and ERP stay excluded |
| D185 | **Readiness option A:** every capability is described as in development; nothing on the reference landing page is treated as verified or generally available | **Approved** |
| D186 | Specific security, precision and integrity claims (two-factor authentication, append-only ledgers, reversal-only corrections, paisa-exact or server-verified calculations) are claim CL-17, status `pending-evidence`, blocked by the output guard until engineering evidence is on file (B-10). No tax compliance, IRD approval, CBMS, audit readiness, return filing or complete accounting claims (CL-X) | **Approved** |
| D187 | Product catalogue, inventory and stock levels (CL-04 to CL-06) move to the roadmap: one sentence on /features, no homepage presence | **Approved** (relevance reviewed: secondary to the trade-operations positioning) |
| D188 | Sample data replaced by one synthetic trade deal (`content/sample-data.ts`): fictional parties, PI references and NPR figures that reconcile across every preview (deal total, advance, cheques, bank lines, VAT). Nothing is taken from the application, its sign-in page or its users | **Approved** (S8); supersedes the D181 data set |
| D189 | Visual changes within the approved design: a trade-deal composition replaces the concept hero illustration (S7); the dark showcase has four tabs (Trade operations, Payments and cheques, Bank matching, VAT records); a three-step workflow; a "Built for teams" section with an access matrix; business illustrations move to /solutions with new port and factory scenes. Navigation, tokens, typography, grid and footer wordmark unchanged | **Approved**; implemented |
| D190 | Content guard (`scripts/check-output.ts`) aligned with the new scope without weakening it: "invoice" is allowed only as "proforma invoice"; newly blocked terms are ERP, compliance/compliant, audit-ready, CBMS, auto-match, two-factor/2FA, append-only and paisa. Only sentences flagged as negative statements (FAQ `negative`, /features "What we don't claim") are allow-listed | Implemented |
| D191 | "Request a demo" and "Sign in" links are deferred until a contact channel (B-02) and the domain architecture (D192) are approved | **Approved** (S6) |
| D192 | **Domain architecture (planning only):** briznex.com becomes the marketing site; www.briznex.com becomes a marketing alias only after the application has migrated safely; app.briznex.com is the proposed application address. No DNS, redirect or deployment change until separately approved (docs/24, launch blocker B-09) | Proposed; planning only |
| D193 | **Market-ready positioning.** The product owner confirmed Briznex is ready for market (2026-12-09). All development-stage wording is removed from the public site: no "in development" labels, "being built" or intent phrasing, beta or early-version references, or roadmap block. Capabilities CL-13 to CL-16 are described in the present tense. Still in force: no customer numbers, launch dates or pricing; registration stays closed ("opens later"); security and precision claims (CL-17) remain blocked pending engineering evidence (B-10); no compliance, IRD, CBMS, ERP or complete-accounting claims | **Approved** (product owner); supersedes D185 (option A), D28 (site-level pre-launch status) and D187's roadmap sentence |
| D194 | **Motion system (WP-08B)** implemented as approved: hero deal sequence (CSS only, once, ≤ 2.4 s); showcase sliding indicator, desktop crossfade and per-tab record trails; one-time workflow, access-matrix and Solutions scene reveals; button and FAQ microinteractions. Motion tokens are in `tokens.css`; the rules are enforced by `motion.test.ts` (docs/25). No animation libraries. Navigation unchanged and verified pixel-identical. Market-ready positioning (D193) preserved | **Approved** (product owner, 2026-12-10); implemented, not deployed |
| D195 | Payments and cheques showcase shows "Due from Harbour Retail Ltd.: NPR 7,93,260", the sample deal's balance (total NPR 13,22,100 minus the 40% advance of NPR 5,28,840), so the tab shows received, outstanding and pending together | **Approved** |
| D196 | Showcase panels are `active`, `leaving` or `idle`. Non-active panels are `inert` and `aria-hidden`; idle panels use `content-visibility: hidden`. Highlights animate an opacity underlay, not `background-color`, with a peak opacity of 0.45 (AA at peak) | Implemented (TBT investigation outcome) |
| D197 | Staging readiness now requires the expected `X-Staging-Build` on consecutive GET responses (default 3, 5 s apart, within the existing bounded number of probes), because a Cloudflare rollout reaches edge locations progressively and one matching response does not prove it has settled. Readiness logs and the build-identity check report the expected and received commits with `cf-ray`, `cf-cache-status` and `age`. The identity check itself is unchanged and still runs once, exactly. Investigated after the `1b030eb` run (48/49): the failure was not reproducible afterwards (12/12 HEAD and GET, plain and cache-busted, served `1b030eb`; updated checks 49/49) | Implemented; workflow unchanged |
| D198 | **WP-09 verdict: NO-GO** until the Class A launch blockers in docs/26 §2 are closed. The website (design, motion, content) is frozen and passes every automated check; the open items are company identity, contact, a short Privacy Notice, capability confirmation, domain facts, GitHub protection and release approval | Recorded (2026-12-11) |
| D199 | Recommended launch shape: **Phase 1** puts the marketing site on the apex `briznex.com` only (today it just redirects to www) and leaves the application on `www.briznex.com` untouched, with `_redirects` sending old application paths to www. **Phase 2** (separate approval) moves the application to `app.briznex.com` and hands www to the marketing site | Proposed |
| D200 | Production deploys only through the manual GitHub Actions workflow `production-deploy.yml` (from `main`, exact SHA, confirmation text, `production` environment with a required reviewer, committed release authorisation). Workers Builds to be disconnected from `briznex-website` so there is one path | Proposed; needs owner approval |
| D201 | Pull-request CI (`ci.yml`, job `Verify`) added so the `main` ruleset can require it; ruleset with 0 required approvals for a solo maintainer, no force pushes, no deletion | Prepared; settings unchanged |
| D202 | Production-only `Strict-Transport-Security: max-age=63072000`, matching what browsers already hold for `briznex.com`; no `includeSubDomains` or `preload` | Implemented |
| D203 | Repository stays public: no credentials in it, and environment required reviewers and rulesets are free only for public repositories on a personal plan. Planning documents may move to a private repository later | Recommended |
| D204 | **"Sign in" link** to the Briznex application, at the product owner's request (supersedes the S6 deferral and changes the approved navigation): a secondary button before the header CTA from 1024 px, a full-width secondary button in the mobile menu, and a footer Product link. Target `https://www.briznex.com/signin` (where the application runs today), set once in `site.signIn`; change it to `app.briznex.com` in Phase 2 (docs/26 §4). It is the only approved external link; the link checker still fails on any other | **Approved** (2026-12-12) |
| D205 | The "Sign in" link (D204) now targets `https://app.briznex.com/signin`, at the product owner's request. **Publishing dependency:** on 2026-12-12 `app.briznex.com` had no DNS record, so the link would fail until the application is added to that hostname on Vercel and its DNS record created (docs/26 §4 Phase 2, step 1). Do not deploy this build to production before that | **Approved** (2026-12-12) |
| D206 | Runtime smoke test: the rate-limit check sends requests until the first 429, bounded at 61, instead of a fixed burst of 30. The local limiter counts in fixed 60-second windows, so a window boundary during the run could let all 30 through (staging deploy run 48989361055 for `156fce6`; reproduced locally 1 in 3). Within 61 requests one window must exceed the limit of 30, so a limiter that never refuses still fails | Implemented (2026-12-12) |

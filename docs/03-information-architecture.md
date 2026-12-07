---
title: Sitemap and information architecture
status: approved-preliminary
version: 1.0
owner: Briznex product owner (Cloudocol Technologies)
approval_gate: G3
last_reviewed: 2026-12-07
sources: Phase 3; Phase 6 (D53); Phase 8 section 8.4
---

# Sitemap and information architecture

> This document was consolidated in WP-01 from the approved planning records (Phases 0–8 and the UX/WCAG revisions). Later decisions supersede earlier text: where this file and `docs/08-decision-register.md` disagree, the decision register wins; where values disagree with `apps/web/src/styles/tokens.css`, the code wins and this file must be corrected in the same pull request.

# PHASE 3: Sitemap and Information Architecture

## 3.1 Sitemap (launch)

```
/                 Home
/features         Features (capabilities with readiness labels)
/solutions        Solutions (primary segment first; others under "also exploring")
/about            About Briznex & Cloudocol Technologies
/early-access     Get Early Access (primary conversion)
/contact          Contact
/privacy          Privacy Policy
/terms            Terms of Use (website)
(404)             Not found: served for any unknown path
```

There is **no `/thank-you` page**. The success message appears on the same page only after the backend confirms the request was stored, so a confirmation page can't be reached without a real submission.

## 3.2 Navigation hierarchy

- **Header:**
  - Briznex logo (links to `/`)
  - Features · Solutions · About · Contact
  - **[Get Early Access]** primary button
  - No dropdowns at launch: each section is one page
  - No "Log in" until the app exists
- **Footer:**
  - Product: Features, Solutions, Get Early Access
  - Company: About, Contact
  - Legal: Privacy Policy, Terms of Use
  - Endorsement: "Briznex is a product of Cloudocol Technologies"
  - © {year} {legal entity name: Open}
  - Approved contact email
- **Skip link** to the main content comes first. The current page is marked with `aria-current="page"`.

## 3.3 Page objectives, audience, content order and conversion

| Page | Objective | Primary audience | Content order (top to bottom) | Conversion |
|---|---|---|---|---|
| **Home** | Within seconds, communicate what Briznex is, who it's for and that it's at an early stage; send visitors to early access | Owners and managers of wholesale and distribution businesses | 1. Hero: value statement (Phase 4), the audience, a status line "Currently in development" 2. Three operational problems 3. Product overview: only capabilities that can be published, with labels 4. Labelled illustrative concept or abstract visual 5. Who it's for, linking to Solutions 6. Product principles, written as intentions rather than claims 7. How early access works (3 steps) 8. Cloudocol endorsement 9. Final CTA | Primary: Get Early Access. Secondary: Explore Features |
| **Features** | Explain capabilities honestly by module and readiness | Evaluators comparing options | Introduction + legend for the readiness labels → module sections (CAP-01/02 at launch, if confirmed) → "Planned" (only roadmap items you've approved) → product vision (generic) → CTA | Early Access. Secondary: Solutions |
| **Solutions** | Show understanding of the primary segment's work | Wholesalers, distributors, traders | Introduction → primary-segment challenges → how Briznex is meant to help (links to capabilities with labels) → "also exploring" retail and import/export (short) → CTA with business type pre-selected | Early Access (pre-selected) |
| **About** | Build trust in who is behind Briznex | Evaluators, partners, potential hires | Mission → why we're building Briznex → Cloudocol Technologies (checkable facts only) → principles → team (only if you approve) → contact CTA | Contact. Secondary: Early Access |
| **Get Early Access** | Capture qualified leads | Visitors who already intend to sign up | What early access means (honest) → form → privacy note → what happens next → short FAQ → email alternative | Form submission |
| **Contact** | Handle general, partnership and press enquiries | All | Approved email(s) → company details (if approved) → expected response time (if approved) → link to Early Access for product interest | Email. Secondary: Early Access |
| **Privacy / Terms** | Meet legal obligations; transparency | All | Version, effective date, sections from counsel | — |
| **404** | Get the visitor back on track | All | Message → main links → CTA | Home / Early Access |

## 3.4 Internal linking strategy

- Every page links to `/early-access` (header and final CTA).
- Home links to Features, Solutions and About.
- Features and Solutions link to each other: capability ↔ segment.
- Link text describes the destination. No "click here".
- The footer links to every page.
- CI checks that no page is orphaned and that every internal link resolves.
- Breadcrumbs only once nested pages exist.
- No links to `app.briznex.com` until it launches.
- External links get `rel="noopener noreferrer"`. Links don't force a new tab.

## 3.5 URL conventions

- Lowercase, hyphenated English words.
- No trailing slash, no file extensions, no dates.
- At most 2 levels at launch.
- URLs are stable once published. Any change needs a 301 in `_redirects`.
- Query parameters are never used for content. The only one is the form pre-selection on Solutions, and it's excluded from the canonical URL.
- In-page anchors have stable IDs.
- **Future translation:** `/ne/...` prefix with `hreflang`. English stays at the root as `x-default`.
- **Future pages:**
  - `/features/{module}` and `/solutions/{segment}`
  - `/pricing` (after approval)
  - `/blog/{slug}`
  - legal pages for the SaaS product (e.g. `/terms/service`)

## 3.6 Responsive navigation behaviour

- **1024 px and wider:** full horizontal navigation plus the CTA button.
- **Below 1024 px:** logo, a compact CTA ("Early access") and a menu button.
- **Menu button:** a `<button aria-expanded aria-controls>` labelled "Menu" / "Close menu". It opens a **disclosure panel in the normal page flow** below the header, rather than a modal, so no focus trap is needed.
  - Escape closes the panel and returns focus to the button.
  - The panel closes when the visitor navigates.
  - Links are stacked with touch targets of 44 px or more, above WCAG's 24 px minimum.
- **Without JavaScript:** the footer navigation always provides every link. `<details>`/`<summary>` as a menu that needs no JavaScript will be assessed in Phase 9.
- **Sticky header:** compact (about 56 px on mobile, 64 px on desktop). `scroll-padding-top` stops it hiding focused elements (WCAG 2.4.11).
- **Motion:** none, or minimal, with `prefers-reduced-motion` respected.
- **Zoom:** reflow at 320 px / 400% zoom uses the mobile pattern.

## 3.7 Launch scope compared with later additions

| At launch | Later (each needs approval) |
|---|---|
| 8 pages + 404, English | `/ne/` Nepali version |
| Single Solutions page | Separate pages for each segment |
| Single Features page with readiness labels | Separate pages for each module, product tour, real screenshots |
| Early-access form (once G13c is approved) | Contact form, demo booking, newsletter |
| Organization + WebSite structured data | SoftwareApplication / Product, once offers exist |
| — | Pricing, blog/resources, changelog, security/trust page, integrations, careers, customer stories (real only), login link to app |

---

## 8.4 Page specifications

| Route | Objective · audience | Hierarchy and components | CTA destinations | SEO title / meta description | Canonical · OG | Claims | Acceptance | Blockers |
|---|---|---|---|---|---|---|---|---|
| `/` **(M1)** | Explain what Briznex is, show the pre-launch status, convert; owners and managers of trading businesses | Header · Hero · BusinessChallenges · ProductDirection · Segments · Approach (dark) · AboutBriznex · FAQ (home) · EarlyAccess · Footer | Header and hero CTA → `#register`; Explore Briznex → `/features`; segments link → `/solutions`; About → `/about` | "Briznex \| Business management software for trading businesses" / "Business management software in development for traders, wholesalers and distributors, starting with products and stock. Get early access." | https://briznex.com/ · OG 1200×630 (lockup + headline, no UI) | CL-01–10 | Matches the prototype at 5 widths; Lighthouse objectives (NFR-03); 0 axe violations | F-02 company description; legal name; Privacy Notice page for the form link |
| `/early-access` **(M1)** | Registration; high-intent visitors | Header · page hero (title) · terms + form (`id="register"`) · FAQ (all approved) · Footer | Header CTA → `#register` | "Get early access \| Briznex" / "Register your interest in Briznex for free. No obligation. Get product availability updates." | https://briznex.com/early-access | CL-03, CL-07, CL-08, CL-11 | Form closed until WP-07; terms verbatim | Privacy Notice; consent wording; contact route |
| `/404` **(M1)** | Recovery | Header · "Page not found" · links Home / Early access · Footer | Home, Early access | "Page not found \| Briznex" · noindex | none | none | Served with status 404 by `not_found_handling` | none |
| `/features` (M2) | Explain what's being built first | Phase 4 §4.14 copy; ConceptSheet; FAQ subset | Early access; Solutions | Phase 4 §4.11 | self | CL-03–06, CL-12 | Intent wording only | Copy review G4 |
| `/solutions` (M2) | "Is it for me?" | Phase 4 §4.15 table as a responsive list; CTAs pre-select business type (`?type=` read client-side inside the form island only) | Early access (pre-selected) | §4.11 | self (query ignored) | CL-02 | No segment claims | none |
| `/about` (M2) | Trust | §4.16 | Contact; Early access | §4.11 | self | CL-09, CL-10 | No placeholders | Company details (Q-08), team (Q-22) |
| `/contact` (M2) | Enquiries | §4.17; no form | mailto (text shown too) | §4.11 | self | CL-09 | Approved address only | Contact email (Q-07) |
| `/privacy`, `/terms` (M2) | Legal | Counsel text, version, date | none | "Privacy Notice \| Briznex" etc. | self | CL-11 | Counsel sign-off | **Counsel (Q-09)**; the form can't open without the Privacy Notice |

**All routes:**
- static HTML; no trailing slash
- `metadataBase` https://briznex.com
- `robots` noindex outside production
- included in `sitemap.ts` only when published
- JSON-LD for Organization and WebSite on `/` only

**Milestone order:** M1 = `/`, `/early-access`, `/404` (+ legal page shells marked noindex until counsel text arrives). M2 = the rest.

## Implemented routes (WP-05/WP-06, 2026-12-07)

Published: `/`, `/features`, `/solutions`, `/about`, `/early-access` and the 404 page. Header: Features · Solutions · About + registration CTA (D109, D112). Footer: Product (Features, Solutions, Early access) · Company (About).

Deferred (not built, not linked): `/contact`, `/privacy`, `/terms`, pricing (D121).

Development-only (never built in production): `/design-system`, `/early-access/test-form` (D111).

Full route inventory: `13-wp05-wp06-report.md` §2.

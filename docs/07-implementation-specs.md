---
title: Implementation specifications and work packages
status: approved-preliminary
version: 1.0
owner: Briznex product owner (Cloudocol Technologies)
approval_gate: G8 / Phase 9
last_reviewed: 2026-12-07
sources: Phase 8 sections 8.8, 8.12, 8.13
---

# Implementation specifications and work packages

> This document was consolidated in WP-01 from the approved planning records (Phases 0–8 and the UX/WCAG revisions). Later decisions supersede earlier text: where this file and `docs/08-decision-register.md` disagree, the decision register wins; where values disagree with `apps/web/src/styles/tokens.css`, the code wins and this file must be corrected in the same pull request.

## 8.8 Work packages

Effort is for one developer, in working days; the estimates are rough.

| WP | Depends on | Effort | Deliverables | Acceptance and definition of done | Risks |
|---|---|---|---|---|---|
| **WP-01 Project foundation** | Phase 9 approval | 0.5–1 | Repository inspection note; Next 16 app (App Router, static export, `trailingSlash:false`); `package.json` with exact versions + `packageManager`; `.nvmrc` 24.23.0; `pnpm-workspace.yaml` (with `minimumReleaseAge`, `onlyBuiltDependencies`); strict `tsconfig` (`strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`); ESLint flat config (next + jsx-a11y); Prettier; `.editorconfig`, `.gitignore`, `.env.example`; scripts `dev / build / lint / typecheck / format:check`; README; `docs/` set (see 8.9) | `pnpm install --frozen-lockfile`, `build` (produces `out/index.html`), `lint`, `typecheck` and `format:check` all pass; `pnpm audit --prod` clean; no secrets; committed to `claude/affectionate-brown-ko18b1` | Toolchain churn (mitigated by pins); pnpm 12 config differences |
| **WP-02 Design system foundation** | WP-01 | 2–3 | `tokens.css` (8.2); `globals.css`; Inter via next/font/local + OFL licence; Container, Section, Button, TextLink, Field/Input/Select/Textarea, Checkbox, Disclosure, Spinner; SVG Lockup (interim from the prototype geometry; F-01 swaps in the designer's outline); content scaffolding (`claims.ts`, `site.ts`, `faq.ts`); build guards (8.5); a `/_design` preview page excluded from the export and sitemap (or a test-only route) | Token values match 8.2 exactly; component states match the prototype; contrast unit test over the token pairs; focus visible; reduced motion respected; guards fail on placeholder or forbidden terms | Tailwind v4 `@theme inline` syntax; scope creep in the component API |
| WP-03 Global layout | WP-02 | 1.5–2 | RootLayout, SkipLink, Header, DesktopNav, MobileMenu (client), Footer; `scroll-padding` | Keyboard and Esc behaviour; F-05 test; no CLS from the header | Focus handling |
| WP-04 Homepage | WP-03 | 3–4 | 8 sections, LevelField, ConceptSheet, FAQ (home) | Visual match at 5 widths; claims guard passes; 375 px height within ±5% of 7,076 px (prototype minus the 72 px simulation note) | Pixel parity versus the prototype |
| WP-05 Early-access experience | WP-04 | 2–3 | `/early-access`; EarlyAccessForm with `availability="closed"` in production and the full state machine behind a test flag; FAQ (all) | No submit possible when closed; state tests for all 8 states; no network call in closed mode | Pressure to open the form early |
| WP-06 Supporting pages | WP-03; content | 3–4 | `/features`, `/solutions`, `/about`, `/contact`, legal shells, `/404` | Only pages with approved content are published; others aren't exported and aren't in the sitemap | Content and legal delays |
| WP-07 Lead processing | **Separate approval**; Q-09, Q-12, Cloudflare | 4–6 | Worker, D1 migrations, Turnstile, rate limiting, outbox and cron, notifications, retention jobs, runbook | 8.6 security tests pass; privacy review sign-off; staging end-to-end | Legal review; email provider |
| WP-08 QA and SEO | WP-04–06 | 3–4 | Playwright + axe suites, assistive-technology test log, Lighthouse CI, metadata, `sitemap.ts`, `robots.ts`, `_headers` (CSP hashes, HSTS staged), output assertions | 0 axe violations; manual AT pass; Lighthouse objectives met (or deviations documented); indexing safeguards verified | CSP hashing complexity |
| WP-09 Staging and production | WP-08; **separate deployment and DNS authorisation** | 1–2 + DNS lead time | Workers Static Assets config, staging with Access, production deploy workflow, DNS, Search Console | G13(a)–(e) sign-offs | Registrar and DNS access (Q-10, Q-11) |

**Definition of done (every PR):**
- Build, lint, typecheck and format all pass.
- Tests pass, where they exist.
- No new axe violations once the WP-08 suite exists.
- Screenshots for UI changes.
- Documentation updated in the same PR.
- No placeholder or forbidden claim in the output.
- Lockfile committed.
- No secrets.

## 8.12 Launch blockers and unresolved decisions

| ID | Blocker | Blocks |
|---|---|---|
| B-01 | Approved company description, legal name, registered address (Q-08) | About, footer, M1 publish |
| B-02 | Contact email (Q-07) | Contact, footer, form failure route |
| B-03 | Privacy Notice and Terms by counsel; consent wording; legal basis D36/D37; retention; D57 log retention (Q-09) | Form opening, legal pages |
| B-04 | Outlined SVG wordmark (F-01) and designer refinement; trademark search (Q-06) | Production logo |
| B-05 | Email hosting and notification provider (Q-12) | WP-07 |
| B-06 | Registrar, DNS, Cloudflare account and owner (Q-10, Q-11) | WP-09 |
| B-07 | Approvers for G13(a)–(e) (Q-18) | Go-live |
| B-08 | IRD/CBMS position (Q-03) | Any future billing claim (not M1) |
| B-09 | **Domain conflict:** www.briznex.com serves the live Briznex application (Vercel); the marketing site may not take briznex.com or www until the application has a confirmed new address and a tested migration (D192, docs/24) | WP-09, production launch |
| B-10 | Engineering evidence for security, precision and integrity claims (CL-17: two-factor authentication, append-only ledgers, exact calculations) | Publishing any of those claims |

Implementation of WP-01 to WP-05 is **not** blocked by any of these. Placeholders are guarded and the form stays closed.

## 8.13 Implementation readiness

| Area | Ready? | Note |
|---|---|---|
| Requirements, IA, content | Yes | Approved; claims register defined |
| Visual design and tokens | Yes | Indigo validated by measurement |
| Component and page specs | Yes | 8.3, 8.4 |
| Dependencies | Yes | Exact versions, 0 advisories; re-check on install day |
| Brand assets | Partial | Interim SVG from the prototype geometry; final outline pending (B-04) |
| Content for publishing | Partial | Company, contact and legal details pending (B-01 to B-03) |
| Backend | Specified, not authorised | WP-07 |
| Hosting | Specified, not authorised | WP-09 |

**Assessment: ready to begin WP-01 and WP-02.**

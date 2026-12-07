---
title: Requirements traceability
status: approved-preliminary
version: 1.0
owner: Briznex product owner (Cloudocol Technologies)
approval_gate: all
last_reviewed: 2026-12-07
sources: All phases
---

# Requirements traceability

> This document was consolidated in WP-01 from the approved planning records (Phases 0–8 and the UX/WCAG revisions). Later decisions supersede earlier text: where this file and `docs/08-decision-register.md` disagree, the decision register wins; where values disagree with `apps/web/src/styles/tokens.css`, the code wins and this file must be corrected in the same pull request.

# Requirements traceability summary

| Your requirement | Where it's addressed |
|---|---|
| Positioned as a business management platform, not only inventory | 1.2, D12 |
| Website and SaaS app kept separate | 2.1, ADR-014 |
| Capability register with the 11 fields you listed | 1.6 (Tables A and B) |
| Nothing marked Available without evidence | 1.6 rules, FR-03, D13 |
| Segment evaluation and primary recommendation | 1.3, D11 |
| Minimal form: fields, validation, consent, spam, handling, states, notification, retention, follow-up | 1.9, 2.6 |
| No fake success | 1.9 states, 2.6 step 4, 3.1 (no thank-you page) |
| Brand provisional; no copying | 1.2, Phase 5 gate |
| Corr. 1: Access as primary protection | 2.1 layer 1, 2.5 |
| Corr. 2: noindex without relying on robots.txt | 2.1 |
| Corr. 3: routing, canonical, 404 | 2.1 |
| Corr. 4: metadata by environment and safeguards | 2.1, 2.5, 2.10 |
| Corr. 5: reproducible builds | ADR-005, 2.3, 2.10 |
| Corr. 6: public build config separate from secrets | 2.5 |
| Corr. 7: headers and CSP | 2.7 |
| Corr. 8: vulnerability and compatibility checks | 2.3 gate before installation |
| Corr. 9: privacy obligations | 1.9, 2.7 |
| Corr. 10: measurable objectives, not guarantees | 1.8 |
| Corr. 11: phase numbering and gates | Canonical table, D26 |
| Corr. 12: separate production authorisation | G13(a)–(e), D27 |
| Phase 1–3 deliverables | Sections 1.1–1.13, 2.1–2.12, 3.1–3.7 |
| Official documentation referenced | Sources |


# Updated requirements traceability (Phase 4–5 brief)

| Your requirement | Where it's addressed |
|---|---|
| Approved segments; Nepal first; international identity; varied needs within segments | D11; 4.1, 4.8, 4.15, FAQ 3–4 and 11 |
| Readiness kept internal; honest pre-launch status; intent vs existing distinguished | 4.0, 4.23, D28 |
| No fabricated screenshots, integrations, automation, accounting or reporting | 4.0 rule 3, CL-X, D50 |
| Billing excluded; no compliance claims | D29, 4.14, FAQ 5–6 |
| Early-access offer and "don't promise" list; registration free ≠ subscription free | 4.10, 4.13 §7, 4.18, FAQ 7–10, D30 |
| Revised form; acknowledgement and marketing separate; legal basis | 4.21, 4.24, D31, D36–D37 |
| Validation, spam, duplicates, storage, retention, access, notification failure, real success and failure states | 4.22, 4.24, D38–D40 |
| Brand attributes; international SaaS feel | 4.4, 4.5, Phase 5 assessment |
| Phase 4 list (positioning … eligibility) | 4.1–4.23 (one section each) |
| Three homepage directions, compared, one recommended | 4.12, D33 |
| Three visual directions with every required element | Phase 5 A, B, C |
| Indigo `#4650B3` treated as exploratory | Direction A, D42 |
| Avoid gradients, glassmorphism, bento grids, oversized headings, fake dashboards | Shared rules; H1 ≤ 52 px; D50 |
| Technical governance (revalidation, peers, advisories, 7-day rule, reproducibility, isolation) | D48, D49; Phase 2 decisions retained |
| Documentation architecture | Documentation section, D46 |
| No installs or repository changes | Context; nothing performed |


## Traceability: Phase 6 brief

| Requirement | Where |
|---|---|
| Option B private HTML artifact; no transmission or storage | Artifact; D59; check results above |
| Headline alternatives compared | Artifact review §2; Headline control |
| IA reconciled with differences justified | Artifact review §1; D53 |
| Viewports 375, 768, 1280, 1440 + 320 validation; switcher | Artifact controls; container-query layouts |
| Greyscale, real copy, placeholders for unresolved details | Artifact; review §6 |
| Two distinct compositions, compared, one recommended | Concept control; review §3; D56 |
| Labelled concept visuals only; no fabricated UI or metrics | Skeleton schematics with "Illustrative concept" labels |
| Form fields and 8 simulated states | Form state control; S8 |
| Duplicate policy revisited | D57; duplicate state note |
| Accessibility and responsive annotations | Annotation layer; review §5 |
| Correction 4.22 → 4.23 | C-01 |

---


## Traceability: Phase 7 brief

| Requirement | Where |
|---|---|
| 8 sections, header and footer; no repetition | Website › Home |
| Three headlines, compared in composition with the 7 criteria; one recommended | Headline control; Review §1; D54 |
| References used conceptually, not copied | Review §2 |
| Identity: wordmarks, symbols, proportions, clear space, minimum size, favicon, colour, light and dark | Brand identity view; D61 |
| Three accents in identical components; assessment; recommendation | Colour comparison view; D42 |
| Inter from the official source; licence preserved; no runtime requests | Font note; Design system › licence; verification |
| Hi-fi homepage and early-access page | Page control |
| Concept visuals labelled; within scope; not screenshots | S3 concept sheet |
| 320, 375, 768, 1280 and 1440 validated; mobile designed; length measured with annotations off | Width control; Review › page length |
| 8 form states; loading; repeat-submit prevention; separate marketing consent | Form state control; verification |
| Tokens and component inventory | Design system view |
| Test results separated from intended compliance | Review › verification; "Not yet tested" |
| No network, storage or collection; platform logging distinguished | Verification; Review › artifact compared with platform |

---
---


## 8.11 Requirements traceability (Phase 8 brief → section)

| Brief item | Where |
|---|---|
| §1 decisions | 8.0 |
| §2–3 colour, contextual tokens, measured contrast | Artifact › Colour system; 8.2; D68–D72 |
| §4 artifact revision | Artifact v 1796633753-32f4 |
| §5 design review | Artifact › Review (F-01 to F-14); mobile 7,427 → 7,148 px |
| §6 identity | 8.1; Artifact › Brand identity (favicon rasters) |
| §7 tokens | 8.2 |
| §8 components | 8.3 |
| §9 pages | 8.4 |
| §10 claims | 8.5 |
| §11 backend boundary | 8.6; D77 |
| §12 dependencies | 8.7 |
| §13 work packages | 8.8 |
| §14 documentation | 8.9 |
| §15 QA | Artifact › Review (completed versus pending) |
| §16.14–16 | 8.12–8.14 |


## WP-03 and WP-04 (2026-12-07)

| Requirement | Specification | Implementation | Verification |
|---|---|---|---|
| Global header, mobile menu, footer | 8.3 global layout; D83 | `components/layout/*` | 12-wp03-wp04-report.md: keyboard, menu, 2.4.11 |
| No broken links or empty pages | WP-03 brief | `config/navigation.ts` (D101–D103) | `navigation.test.ts`, `check-links.ts` |
| Eight-section homepage | D53, 4.13, D91 | `components/home/*`, `content/home.ts` | Screenshots; `home.test.ts` |
| Illustrative bars disclosed | D93 | `ConceptBoard.tsx` | `home.test.ts` |
| Registration closed | D77, D104 | `EarlyAccess` section | `navigation.test.ts`; no form in output |
| FAQ single source | 8.5 | `faqFor('home')` | `faq.test.ts` |
| WCAG 2.2 AA target | NFR-01 | All components | 12-wp03-wp04-report.md matrix |

## WP-05 and WP-06 (2026-12-07)

| Requirement | Specification | Implementation | Verification |
|---|---|---|---|
| One registration state across all CTAs | Owner brief; D109 | `config/registration.ts` | `navigation.test.ts`; doc 13 §1 |
| Production closed: no form, no data collection | D77, D110 | `RegistrationStatus`; `app/early-access/page.tsx` | Output guard; browser check (0 forms or inputs) |
| Test form excluded from production by build-time isolation | D111, ADR-019 | `*.preview.tsx`; `next.config.ts` | `check-output.ts` (+ tests); negative tests; 0 markers in production HTML/JS |
| Form fields, consent, states, accessibility | D31, D57, D88, D89 | `EarlyAccessForm`, `lib/registration.ts` | `registration.test.ts`; browser state run (doc 13 §5, §10) |
| Features, Solutions, About, 404 | 4.14–4.16; owner brief | `app/*/page.tsx`, `content/*.ts` | `home.test.ts` claims and content; screenshots |
| Navigation and contextual links | D112 | `config/navigation.ts`, `HeaderShell`, `HomeSections` | `navigation.test.ts`, `check-links.ts` |
| SEO metadata, sitemap, robots | 4.11; ADR-008; D113 | `lib/metadata.ts`, `sitemap.ts`, `robots.ts` | Production export inspection (doc 13 §7) |
| WCAG 2.2 AA review | NFR-01 | All pages | doc 13 §10 (automated; AT pending) |

## WP-07A (2026-12-07)

| Requirement | Specification | Implementation | Verification |
|---|---|---|---|
| Versioned API, strict validation, safe errors | Brief §5; D126 | `contract.ts`, `handler.ts` | `api.test.ts`; runtime smoke |
| Minimal schema, migrations, parameterised SQL | Brief §6 | `migrations/0001_initial.sql`, `repository.ts` | All tests run the migration; runtime smoke |
| Duplicate protection without overwrite or enumeration | D57, D123, D124 | `repository.ts` | `duplicates.test.ts`; runtime smoke |
| Turnstile abstraction, fail closed | Brief §8; D127 | `verification.ts`, `config.ts` | `verification.test.ts`, `config.test.ts` |
| Abuse protection | Brief §9; D128 | `rate-limit.ts`, `handler.ts` | `abuse.test.ts`; runtime smoke (429) |
| Outbox, retries, recovery | Brief §10; D125 | `notifications.ts` | `notifications.test.ts`; runtime smoke (Cron) |
| Retention and erasure (provisional) | Brief §11; D129 | `retention.ts` | `retention.test.ts` |
| Configuration, secrets, isolation | Brief §12–13; D130 | `config.ts`, `wrangler.jsonc`, `check-config.ts` | `config.test.ts`; `pnpm check:config` |
| Local frontend integration | Brief §14; D133 | `registration-client.ts`, `EarlyAccessForm`, harness | `registration-client.test.ts`; browser integration (doc 13 addendum) |
| WCAG reporting correction | Brief §16; D134 | — | `14-wcag-evidence-register.md` |

## WP-07B (2026-12-07)

| Requirement | Specification | Implementation | Verification |
|---|---|---|---|
| Account verification and secure access | Brief §2 | Not possible (no credentials; API blocked) | doc 17 §3 |
| At-least-once delivery, recording-failure case | Brief §3; D138 | `notifications.ts` | `notifications.test.ts` |
| Turnstile idempotency on retry | Brief §3 | `verification.ts` | `verification.test.ts` |
| Rate-limit semantics, shared IPs, hashed keys | Brief §3; D139 | `rate-limit.ts`; doc 15 §7 | `abuse.test.ts` |
| Email normalisation review | Brief §3; D135 | `email.ts` | `duplicates.test.ts`, `contract.test.ts` |
| Deletion vs eventual expiry | Brief §3 | doc 15 §9 | — |
| Staging resources (names, no duplicates, no production) | Brief §4; D136 | `wrangler.jsonc`, `wrangler.staging.json` | `config.test.ts`, `gateway.test.ts`, dry-runs |
| Protected staging, no bypass, no indexing | Brief §5; D137 | `apps/web/worker/` | `gateway.test.ts` |
| Environment isolation | Brief §6; D140 | `check-config.ts`, `config.ts` | `config.test.ts`; doc 17 §6 |
| Secrets handling | Brief §8; D141 | `secrets.required` | doc 17 §8 |
| Email options, costs | Brief §9–10 | — | doc 17 §10–11 |

## Deployment readiness (2026-12-07)

| Requirement | Implementation | Verification |
|---|---|---|
| Production Wrangler configuration | `apps/web/wrangler.jsonc` | `checks.test.ts`; `release:dry-run` |
| Pinned Wrangler, explicit configuration | `apps/web/package.json`; `scripts/release/deploy.ts` | Lockfile; dry-run output |
| Fail-closed safeguards (14 cases) | `scripts/release/checks.ts`, `readiness.ts`, `build-production.ts` | 15 unit tests; command-level runs (doc 18 §4) |
| Release authorisation | `release/production-release.json` | `checks.test.ts` |
| Static hosting behaviour | `wrangler.jsonc` asset settings | Local `wrangler dev` verification (doc 18 §8) |
| Documentation and ADR | doc 18, ADR-022 | — |

## WP-08A (2026-12-07)

| Requirement | Implementation | Verification |
|---|---|---|
| Release authorisation without a circular hash | `scripts/release/*`, `context.ts` | `authorisation.test.ts`; local authorised-path dry-run (doc 19 §2) |
| Accessibility audit | Lockup fix, table fix | axe 0 violations; doc 14 update; doc 19 §3 |
| Browser compatibility | — | doc 19 §4 (Chromium only) |
| Performance | Font subset, favicon | Lighthouse, doc 19 §5 |
| Technical SEO | Descriptions | doc 19 §7 |
| Security headers and export contents | `generate-headers.ts`, release checks | `generate-headers.test.ts`, `checks.test.ts`, local headers (doc 19 §6) |

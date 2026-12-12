---
title: Risk register
status: approved-preliminary
version: 1.0
owner: Briznex product owner (Cloudocol Technologies)
approval_gate: all
last_reviewed: 2026-12-07
sources: All phases
---

# Risk register

> This document was consolidated in WP-01 from the approved planning records (Phases 0–8 and the UX/WCAG revisions). Later decisions supersede earlier text: where this file and `docs/08-decision-register.md` disagree, the decision register wins; where values disagree with `apps/web/src/styles/tokens.css`, the code wins and this file must be corrected in the same pull request.

# Key risks

| Risk | Impact | Mitigation |
|---|---|---|
| Claiming features before they're confirmed | Credibility and legal exposure | Capability register, build-time check, content approval |
| Billing marketed without confirmed compliance | Regulatory and reputational damage | CAP-08 can't be published until compliance is confirmed |
| No social proof | Lower conversion | Honest early-stage message, Cloudocol transparency, quality execution |
| Content and brand inputs delayed | Schedule slips | Phase 5 can continue on provisional tokens |
| Privacy non-compliance | Legal exposure | Counsel review before G13(c) |
| DNS or account access not available | Can't deploy | Answer Q-10 and Q-11 before G12 |
| Positioning too broad | Weak message | Single primary segment (D11) |
| Tooling compatibility churn | Build failures | Pins, gate before installation, ADRs |


# Updated risk register

| ID | Risk | Likelihood / impact | Mitigation | Owner |
|---|---|---|---|---|
| R-01 | Copy implies capabilities that are only intended | M / H | Intent wording, claims register, build-time enforcement, G4 review | Content + product |
| R-02 | Compliance or billing claims made by implication (e.g. answering IRD questions loosely) | M / H | FAQ 5–6 wording; CL-X; counsel review | Product + legal |
| R-03 | Early-access copy read as a promise (beta, discounts, dates) | M / M | "What it doesn't mean" block; FAQ 8–10 | Content |
| R-04 | Legal basis or retention wrong for Nepal or GDPR | M / H | Counsel sign-off before the form goes live (G13c) | Legal |
| R-05 | Leads lost because a notification failed | L / H | Outbox + Cron retry + daily digest | Engineering |
| R-06 | Personal data spread into email inboxes | M / M | Minimal notification payload; deletion covers mailboxes | Engineering + operations |
| R-07 | Premium-minimal design feels cold or empty to owner-operators | M / M | B's readability adoptions; test with early-access participants | Design |
| R-08 | Accent colour not distinctive; brand confusion | M / M | Accent test in Phase 7; trademark and search clearance | Brand |
| R-09 | Concept visuals mistaken for real UI | L / H | Single-object schematics only; visible labels; D50 | Design |
| R-10 | Tagline not protectable or generic | M / M | Clearance search; alternatives ready | Brand + legal |
| R-11 | Keyword assumptions wrong | M / L | Validate before Phase 9; Search Console after launch | Marketing |
| R-12 | Thin pre-launch content limits SEO | H / L | Accept for MVP; plan post-launch content | Marketing |
| R-13 | Delays in content or brand inputs block design | M / M | Provisional tokens; parallel phases | PM |
| R-14 | Dependency or tooling churn before G8 | M / M | Revalidation gate; pins; 7-day threshold is a minimum, not proof | Engineering |
| R-15 | Staging indexed or exposed | L / H | Access + noindex layers + CI checks (unchanged) | Engineering |

## Added in WP-01 (2026-12-07)

| ID | Risk | Likelihood / impact | Mitigation | Owner |
|---|---|---|---|---|
| R-16 | ESLint 9.39.5 is reported as deprecated and no longer supported, but ESLint 10 is blocked by eslint-config-next's plugins (react, import, jsx-a11y support ≤ 9) | H / M | Keep 9.39.5 pinned; watch eslint-config-next for ESLint 10 support; upgrade in a dedicated PR | Engineering |
| R-17 | `@theme inline` / `@theme static` and `in-[…]` variants are Tailwind v4 features: behaviour could change in a minor release | L / M | Exact pins; contrast tests read tokens.css; visual check of the design-system preview on every upgrade | Engineering |
| R-18 | Interim in-page nav targets could become stale when WP-06 adds pages | M / L | `navigation.test.ts` lists exported routes; update with WP-06 | Engineering |
| R-19 | 200% root text at 320 px overflows (beyond 1.4.4 scope) | L / L | Re-check in WP-08 with real browser text-zoom | Engineering |

## WP-05 and WP-06 updates (2026-12-07)

| ID | Risk | Likelihood / impact | Mitigation | Owner |
|---|---|---|---|---|
| R-18 | *Closed.* Interim in-page nav targets became real routes (D112); `navigation.test.ts` checks every link against `publicRoutes` | — | — | — |
| R-19 | *Closed.* 320 px + 200% text now has 0 overflow (D116); verified with real zoom, default font size and root override | — | — | — |
| R-20 | Low advisory GHSA-3924-r96c-gp9w in `minimatch` 11.0.6–11.0.9, reached only through the ESLint toolchain (not shipped) | L / L | Not upgraded (no dependency changes authorised); resolve with the next approved toolchain update; `pnpm audit --prod` stays clean | Engineering |
| R-21 | Someone enables registration or ships the test form before WP-07 is verified | L / H | Build-time isolation (ADR-019); production guard fails on open registration, forms, test markers and preview routes; negative tests recorded in doc 13 | Engineering |
| R-22 | Test-form behaviour drifts from the WP-07 server contract | M / M | Shared `lib/registration.ts` rules with unit tests; reuse on the server in WP-07 | Engineering |
| R-23 | Assistive-technology behaviour unverified (status announcements, route changes, names) | M / M | WP-08 screen-reader test log (NVDA, VoiceOver, TalkBack) and axe-core before go-live | Engineering + QA |

## WP-07A updates (2026-12-07)

| ID | Risk | Likelihood / impact | Mitigation | Owner |
|---|---|---|---|---|
| R-24 | Edge CPU per request exceeds the Workers Free 10 ms limit | M / M | Measure in WP-07C; Workers Paid ($5/month) needs approval | Engineering |
| R-25 | IP-based rate limiting blocks people behind shared mobile-carrier NAT | M / M | Generous per-client limit; Turnstile primary; monitor 429s in staging | Engineering |
| R-26 | Rate limits are approximate per location; a distributed flood can exceed them | M / L | Endpoint ceiling, Turnstile, optional WAF rule; Durable Objects only if needed | Engineering |
| R-27 | At-least-once notification delivery can send a duplicate internal email | L / L | Lease plus idempotency key; content minimal | Engineering |
| R-28 | Privacy decisions (legal basis, notice, consent wording, retention, processors, transfers) remain open | H / H | Production fails closed until `PRIVACY_DECISIONS_APPROVED`; values marked provisional | Product owner + counsel |
| R-29 | Personal data persists outside D1 (provider mailboxes, D1 Time Travel up to 30 days) after purge or erasure | M / M | Minimal notification content; document in the Privacy Notice; runbook §5 | Operations |
| R-30 | Simulated verification or failure injection reaches a deployed environment | L / H | `config.ts` refuses them outside local; tests | Engineering |
| R-31 | wrangler pins miniflare/ws and other dev-only transitive dependencies with frequent releases | M / L | Exact pin, override, audit each update; not shipped to the website | Engineering |
| R-20 | (Updated) `minimatch` low advisory remains; `ws` high advisory resolved by override | L / L | Unchanged | Engineering |

## WP-07B updates (2026-12-07)

| ID | Risk | Likelihood / impact | Mitigation | Owner |
|---|---|---|---|---|
| R-27 | (Updated) Duplicate internal email when the provider accepts but recording fails | L / L | Tested; idempotency key where the provider supports it; minimal content | Engineering |
| R-32 | One unexplained failure of the workerd runtime smoke test (later runs passed); output not captured | L / L | Capture logs on failure; re-check in CI | Engineering |
| R-33 | Staging exposed if the Access application is missing or wrong at first deployment | L / H | Create Access before deploying; gateway verifies the Access token and fails closed without team and AUD; preview URLs off; registration Worker has no URL | Engineering + product owner |
| R-34 | Account ownership unclear (personal vs company Cloudflare account) | M / H | Provisioning blocked until confirmed (doc 17 §3) | Product owner |
| R-50 | The staging deploy token (*Workers Scripts: Edit*) can technically modify any Worker in the account, including `briznex-website` | L / H | Target guard in code and tests; required reviewer; deployment-branch rule; 30-day expiry; delete after acceptance | Product owner |
| R-51 | Public repository: Actions logs and summaries are public | M / L | Secrets masked (account ID stored as a secret); only identifiers, versions and statuses printed; no personal data in workflows | Engineering |
| R-52 | Environment protection can be absent or dropped without the workflow noticing (misconfiguration, or making the repository private on GitHub Free) | L / H | Guard variables stop runs when the environment is missing (configuration check only); the product owner confirms reviewers and the branch rule in Settings before the first run and after any visibility change | Product owner |
| R-53 | A single person starts and approves every run (no four-eyes review) | M / M | Accepted while the product owner is the sole maintainer; typed confirmation, exact commit and code guards; revisit when a second reviewer exists | Product owner |
| R-54 | *Closed by D178 (staging authentication removed):* Shared Basic-auth credential: no MFA, no per-person audit or revocation, no logout; a leaked password exposes staging until rotated | — | No longer applicable; see R-58 for the public preview | — |
| R-55 | *Closed by D178 (staging authentication removed):* Authentication runs in our Worker, not at Cloudflare's edge: a code defect could expose staging, and unauthenticated floods consume Free-plan Worker requests and CPU | — | No longer applicable; see R-58 for the public preview | — |
| R-56 | *Closed by D178 (staging authentication removed):* Rate limiting is approximate and per Cloudflare location, so a distributed guesser is limited less | — | No longer applicable; see R-58 for the public preview | — |
| R-57 | **Open (WP-07C):** the registration Worker's per-client rate limit has not been shown to return 429 on the hosted platform. Hosted run at 15caa40: 14 back-to-back invalid requests all returned 400 (limiter allowed them). Cloudflare's binding is approximate and eventually consistent per location, so bursts can exceed the configured 10/60 s | M / M | Turnstile (single-use, server-verified) remains the primary abuse control and runs before any storage; unit tests (`abuse.test.ts`, including "the client limit is checked before the body is read") and the local Workers runtime (10 allowed, 11th → 429 `rate_limited`, `Retry-After: 60`, 0 rows) pass; bounded paced probe ready (`rate-limit-probe.ts`). To close: run the paced probe against the hosted registration Worker through an approved protected test route; if it still never limits, add a Durable Object counter (decision needed). Registration stays closed meanwhile | Engineering |
| R-58 | Public staging preview: pre-launch copy is publicly reachable on workers.dev and can be shared or linked; search engines rely on `X-Robots-Tag: noindex` and the non-production robots.txt | M / L | Only approved marketing pages are built (check-output refuses internal routes, forms, the API URL, Turnstile and open registration in public builds); noindex on every response; no personal data collected; production safeguards unchanged | Product owner |
| R-35 | Gateway runs before every asset: free-plan request limit reached → 429 in staging | L / L | Staging volume small; measure | Engineering |
| R-36 | Access signing keys rotate (6 weeks); certs endpoint unavailable → staging denies everyone | L / L | Keys fetched and cached 10 minutes; fail closed by design | Engineering |
| R-37 | Email provider choice drives cross-border processing and duplicate behaviour | M / M | Options and considerations in doc 17 §10; decision needs privacy review | Product owner + counsel |

## Deployment readiness (2026-12-07)

| ID | Risk | Likelihood / impact | Mitigation | Owner |
|---|---|---|---|---|
| R-38 | Workers Builds deploys a development or staging build publicly | M / H | `release:production` only; environment, export, manifest, name-override, branch and authorisation checks; preview builds disabled | Engineering |
| R-39 | An administrator deploys outside the repository workflow | L / H | Account membership, 2FA, scoped tokens; documented limit (doc 18 §4) | Product owner |
| R-40 | Connected Worker keeps the old dashboard settings (`npx wrangler deploy` at the root) | M / L | It fails harmlessly today; change to doc 18 §7 only with launch authorisation | Product owner |
| R-41 | Shallow Builds clone hides the approved commit, so authorised releases fail | L / L | Fails closed; increase clone depth or authorise HEAD | Engineering |
| R-42 | Edge behaviour (no-URL deploy message, headers, caching, custom domain) differs from the local Wrangler simulation | M / L | Verify at the edge during the authorised launch | Engineering |

## WP-08A (2026-12-07)

| ID | Risk | Likelihood / impact | Mitigation | Owner |
|---|---|---|---|---|
| R-43 | Firefox, Safari and real-device behaviour untested | M / M | WP-08B with real browsers and devices before launch | Engineering |
| R-44 | Screen-reader behaviour untested | M / H | Assistive-technology test log before any accessibility statement | Engineering + QA |
| R-45 | Future inline scripts or styles break under the hash-based CSP | L / M | Hashes generated per build; release verification checks coverage; CSP violations monitored in QA | Engineering |
| R-46 | A missing glyph in the font subset falls back to a system font | L / L | Coverage check over the export and source text; extend the ranges when content changes | Engineering |
| R-19 | *(Still closed)* | — | — | — |

## Protected staging preparation (2026-12-08)

| ID | Risk | Likelihood / impact | Mitigation | Owner |
|---|---|---|---|---|
| R-47 | `_headers` may not apply to assets fetched through the gateway's `ASSETS` binding, leaving HTML without the hashed CSP in staging | M / M | The gateway sets baseline headers anyway; `qa/staging-check.mjs` checks the CSP at the edge; if it is missing, add the CSP in the gateway | Engineering |
| R-48 | Staging registration Worker has `REGISTRATION_OPEN=true` | L / M | Since D178 it has no entry point at all: no workers.dev, preview or version URL, no route, and the public preview no longer has a service binding to it. It is not redeployed by the staging workflow; synthetic data only; erasure SQL; re-review before any backend test route is added | Engineering |
| R-49 | *Explained, closed:* `pnpm -r test` stops all packages at the first failure; a registration test failure sent SIGTERM to the website suite, which reported its in-flight files as failed or cancelled. Not a flaky test | — | Read the first failing package's output | — |
| R-34 | (Still open) Account ownership not confirmed to the engineering session | M / H | Operator procedure (doc 20 §4) | Product owner |

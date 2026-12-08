# Briznex website documentation

This folder is the source of truth for the Briznex marketing website from WP-01 onwards. The planning records produced before implementation (Phases 0–8) were consolidated here on 2026-12-07.

## Reading order

| File | Covers |
|---|---|
| [01-product-requirements.md](01-product-requirements.md) | Positioning, audience, capability register, functional and non-functional requirements, lead generation |
| [02-technical-architecture.md](02-technical-architecture.md) | Static export, Cloudflare Workers Static Assets, environments, security, SEO, CI/CD, backend boundary, dependency matrix |
| [03-information-architecture.md](03-information-architecture.md) | Sitemap, navigation, page specifications |
| [04-content-strategy.md](04-content-strategy.md) | Messaging, approved copy, FAQ, form microcopy, claims register |
| [05-visual-foundation.md](05-visual-foundation.md) | Direction A Premium Minimal, Precision Indigo, provisional identity |
| [06-design-system.md](06-design-system.md) | Tokens (Tailwind CSS v4) and component specifications |
| [07-implementation-specs.md](07-implementation-specs.md) | Work packages WP-01 to WP-09, launch blockers, readiness |
| [08-decision-register.md](08-decision-register.md) | Every decision, chronological; later entries supersede earlier ones |
| [09-requirements-traceability.md](09-requirements-traceability.md) | Requirement → specification → implementation |
| [10-development-roadmap.md](10-development-roadmap.md) | Phases, gates, current status |
| [11-risk-register.md](11-risk-register.md) | Risks and mitigations |
| [12-wp03-wp04-report.md](12-wp03-wp04-report.md) | WP-03/WP-04 implementation, deviations, responsive and WCAG results |
| [13-wp05-wp06-report.md](13-wp05-wp06-report.md) | WP-05/WP-06: registration state, routes, test-form isolation, SEO, responsive and WCAG review, WP-07 proposal |
| [14-wcag-evidence-register.md](14-wcag-evidence-register.md) | WCAG 2.2 evidence by category (replaces earlier Pass totals) |
| [15-registration-service.md](15-registration-service.md) | Registration service: architecture, API contract, schema, configuration, security, costs, WP-07B/C |
| [16-registration-runbook.md](16-registration-runbook.md) | Local development, migrations, rollback, notification recovery, erasure, incidents |
| [17-wp07b-staging-preparation.md](17-wp07b-staging-preparation.md) | Protected staging design, resource inventory, access setup, provisioning commands, email options, costs |
| [18-production-deployment.md](18-production-deployment.md) | Production website hosting, release scripts, safeguards, release authorisation, dashboard settings, rollback, launch blockers |
| [19-wp08a-qa-report.md](19-wp08a-qa-report.md) | WP-08A local QA: accessibility, browsers, Lighthouse, SEO, security headers, release authorisation, launch checklist |
| [20-staging-deployment-and-wp07c.md](20-staging-deployment-and-wp07c.md) | Protected staging: exact operator procedure, hosted acceptance (WP-07C, WP-08 hosted), recovery |
| [21-github-actions-staging.md](21-github-actions-staging.md) | Protected staging through manual GitHub Actions: workflows, safeguards, token permissions, secrets and variables, browser instructions |
| [adr/](adr/) | Architecture decision records |

## Rules of authority

1. Code wins for values: `apps/web/src/styles/tokens.css` is authoritative for design tokens, and `apps/web/src/content/*` for copy and claims. Fix the docs in the same pull request.
2. The decision register wins over older narrative text in the other documents.
3. Status labels: **Approved** (decided by the product owner), **Proposed** (recommended, awaiting decision), **Open** (information missing; never invented).

## Change process

Every change that alters a decision, token, claim or page specification updates the relevant document in the same pull request. Pull requests need review before merging; the merge itself is the approval record.

## Launch blockers (summary)

Approved company description and legal name; contact email; Privacy Notice, consent wording and retention (counsel); final SVG wordmark and trademark search; a verified lead-processing backend (WP-07). Until these are resolved, placeholders must not be published and registration stays closed.

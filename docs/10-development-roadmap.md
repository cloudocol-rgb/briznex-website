---
title: Development roadmap
status: approved-preliminary
version: 1.0
owner: Briznex product owner (Cloudocol Technologies)
approval_gate: all
last_reviewed: 2026-12-07
sources: Phase 0–3 canonical phase table; Phase 8 work packages
---

# Development roadmap

> This document was consolidated in WP-01 from the approved planning records (Phases 0–8 and the UX/WCAG revisions). Later decisions supersede earlier text: where this file and `docs/08-decision-register.md` disagree, the decision register wins; where values disagree with `apps/web/src/styles/tokens.css`, the code wins and this file must be corrected in the same pull request.

### Canonical phase numbering (correction 11)

My Phase 0 table merged Phases 6 and 7 and numbered approval differently. This is the corrected list. Each phase ends at an approval gate (G):

| Phase | Name | Gate |
|---|---|---|
| 0 | Repository inspection | G0 passed (conditionally) |
| 1 | Product and website requirements | **G1** you approve |
| 2 | Technical architecture | **G2** you approve |
| 3 | Sitemap and information architecture | **G3** you approve |
| 4 | Content strategy | **G4** you approve the text |
| 5 | Visual foundation and design system | **G5** you approve |
| 6 | Homepage wireframe | **G6** you approve |
| 7 | High-fidelity design | **G7** you approve |
| 8 | Implementation authorisation | **G8** explicit go/no-go |
| 9 | Component and page implementation | **G9** each PR passes build, lint, type check and review |
| 10 | Responsive and accessibility testing | **G10** test report accepted |
| 11 | SEO and performance testing | **G11** test report accepted |
| 12 | Staging deployment | **G12** you authorise the Cloudflare account and staging setup, then review staging |
| 13 | Production authorisation | **G13** separate approvals for each item: (a) zone and DNS changes, (b) site deployment, (c) form endpoint going live, (d) analytics, (e) allowing search indexing |
| 14 | Documentation and handover | **G14** you accept |

---

## Current status (2026-12-07)

| Item | Status |
|---|---|
| Phases 0–8 (planning and design) | Complete; design conditionally approved |
| WP-01 Project foundation | Done on `claude/affectionate-brown-ko18b1` |
| WP-02 Design-system foundation | Done on `claude/affectionate-brown-ko18b1` |
| WP-03 Global layout | Done (report: 12-wp03-wp04-report.md) |
| WP-04 Homepage | Done; accepted with WP-05/06 authorisation |
| WP-05 Early-access experience | Done (closed in production; test-only form); awaiting acceptance (report: 13-wp05-wp06-report.md) |
| WP-06 Supporting pages | Done: Features, Solutions, About, 404. Contact and legal deferred (B-01 to B-03); awaiting acceptance |
| WP-05, WP-06 | Conditionally accepted |
| WP-07A Local registration backend | Conditionally accepted |
| WP-07B Staging infrastructure | Prepared in the repository (doc 17); remote provisioning blocked on account access; no deployment |
| Staging deployment, WP-07C Staging acceptance | Not started; separate approval required |
| WP-08 onwards | Not started; each needs separate approval |
| Production deployment readiness | Prepared on `feat/briznex-deployment-readiness` (doc 18); nothing deployed |
| WP-08A Local QA (accessibility, performance, SEO, security) | Done on `feat/briznex-deployment-readiness` (doc 19); awaiting acceptance |
| Protected staging deployment and WP-07C | Prepared and locally verified (doc 20); remote steps pending on the product owner's computer |
| WP-08B Screen-reader, cross-browser and edge testing | Not started (needs staging and devices; procedure in doc 20 §5.3) |
| WP-09 Staging and production deployment | Needs separate authorisation |

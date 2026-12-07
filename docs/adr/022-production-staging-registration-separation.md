# ADR-022: Separate production website, staging website and registration service

- **Status:** Accepted for preparation; production launch not authorised
- **Date:** 2026-12-07

## Context

Cloudflare Workers Builds connected the existing `briznex-website` Worker to this repository and ran `npx wrangler deploy` at the workspace root. That failed, but it exposed three risks:
- Wrangler's automatic framework detection could guess the deployment.
- Workers Builds forces the connected Worker's name onto whatever configuration is deployed (`WRANGLER_CI_OVERRIDE_NAME`).
- The default website build is a **development** build that includes the test form.

## Decision

1. **Three deployables, three configurations:**
   - **Production website:** `briznex-website`, configured by `apps/web/wrangler.jsonc`. Static assets only.
   - **Staging website:** `briznex-web-staging`, configured by `apps/web/wrangler.staging.json`. Access-protected gateway (ADR-021).
   - **Registration service:** `apps/registration/wrangler.jsonc`, a Worker with D1 (ADR-020).

   None references another except staging's service binding to the registration Worker.
2. **The production website is deployed only by `pnpm release:production`.** That script:
   - builds with an exact production environment and records a manifest
   - verifies the export
   - checks readiness, including the Workers Builds name and branch, the exact Wrangler configuration, freshness, and a two-part release authorisation
   - only then runs the pinned Wrangler with the explicit configuration
3. **No public URL by default.** The production configuration disables `workers_dev` and preview URLs and has no routes. Publishing requires attaching a custom domain (WP-09).

## Consequences

- A development or staging build can't become a production deployment through the supported workflow.
- Account administrators can still deploy by other means. That risk is managed by account membership, two-factor authentication and scoped tokens (doc 18 §4).
- Each release needs a reviewed commit to the release file plus a deploy-time variable.
- The connected Worker needs its dashboard settings changed to doc 18 §7 before any launch.

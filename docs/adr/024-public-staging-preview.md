# ADR-024: Staging is a public, static preview of the informational website

- **Status:** Accepted (D178, D179); supersedes ADR-023 and the gateway parts of ADR-021
- **Date:** 2026-12-08

## Context

Staging exists to preview, review and test the marketing website before briznex.com launches. The product owner decided it should be publicly reachable, with no sign-in and no Cloudflare Zero Trust. Registration stays closed, and the backend (registration Worker, D1, Turnstile) is kept for later backend testing.

## Decision

- **Static assets only:** `briznex-web-staging` is an assets-only Worker on `workers.dev`, the same shape as the production configuration. It has no Worker script, no bindings, no vars, no secrets, no routes and no preview URLs. The target guard (`identifiers.ts --mode web`) and a unit test enforce this.
- **Public builds exclude internal parts:** the public staging and production builds leave out the design-system page, the registration test form, the registration API URL and Turnstile. Only `development` and `preview` builds contain them. `check-output` fails a public build if any of these appear, or if registration is open.
- **Headers:** `_headers` provides the hash-based CSP (no Turnstile, `frame-src 'none'`), `noindex`, `nosniff`, `X-Frame-Options: DENY` and immutable caching for static files. The staging build also adds `X-Staging-Build: <commit>`, so hosted checks can wait, bounded, for the new deployment.
- **Registration API:** not forwarded. `POST /api/v1/early-access/registrations` on the preview gets the static 404/405.
- **Private backend kept:** the private registration Worker (no public URL), D1 database, Turnstile widget and migrations are kept and not deployed by the staging workflow.

## Consequences

- **Pro:** simplest possible staging. No credentials to manage, no authentication code, and nothing that can expose data.
- **Pro:** the staging deploy token needs only Workers Scripts Edit.
- **Con:** pre-launch copy is public (R-58), protected from indexing only by `noindex` and robots.txt.
- **Con:** backend behaviour can't be tested through the public preview. The registration rate-limit issue stays open (R-57). Closing it needs a separately approved, protected test route.
- **Production safeguards are unchanged:** release scripts, the release manifest, `checks.ts`, no DNS change and no production deployment.

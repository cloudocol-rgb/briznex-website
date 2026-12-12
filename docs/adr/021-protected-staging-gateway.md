# ADR-021: Protected staging with an Access-verifying gateway and a private API Worker

- **Status:** Superseded by [ADR-024](024-public-staging-preview.md) (D178). The staging gateway and service binding are removed; the private registration Worker (no public URL) is kept for future backend testing
- **Date:** 2026-12-07

## Context

Staging must be reachable only by named testers, with no bypass through alternate URLs, no exposure of developer-only routes and no indexing. It must not need the briznex.com DNS migration, and it must cost nothing.

## Decision

- **Website Worker `briznex-web-staging`:**
  - serves the staging static export on `workers.dev`, protected by a Cloudflare Access self-hosted application created before the first deployment
  - preview URLs are off
  - `run_worker_first` makes every request pass a gateway that verifies the Access application token, adds noindex and no-store headers, and forwards only `/api/v1/early-access/*` through a service binding
- **Registration Worker `briznex-registration-staging`:** has no `workers.dev`, preview or version URLs and no routes, so the service binding is its only entry point.
- **Same-origin API:** this avoids cross-origin cookies and CORS with Access.

## Consequences

- Asset requests count as Worker invocations: free-plan limits apply, with 429 rather than a charge beyond them.
- Access keys rotate, so they are fetched and cached.
- Production keeps its own design (static assets plus a route) and is decided in WP-09.

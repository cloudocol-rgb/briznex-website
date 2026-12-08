# ADR-023: Protected staging with HTTP Basic authentication in the gateway Worker

- **Status:** Superseded by [ADR-024](024-public-staging-preview.md) (D178): staging is a public preview with no authentication. Kept for the record
- **Date:** 2026-12-08

## Context

The product owner decided not to use Cloudflare Zero Trust or Access for staging. Staging must stay private, keep the registration Worker unreachable, avoid DNS changes and paid services, and be operable from a browser alone.

## Decision

- **Gateway authentication:** `briznex-web-staging` authenticates **every** request in its gateway (`run_worker_first`) with HTTP Basic authentication over HTTPS.
  - **Fail-closed configuration:** any missing or weak setting returns a generic 503 instead of a sign-in prompt. A setting is weak if the credentials are absent, or the password is under 32 characters or not random enough. Missing settings are the environment, the rate limiter, or either binding.
  - **Comparison:** SHA-256 digests compared in constant time.
- **Credentials:** `STAGING_AUTH_USERNAME` and `STAGING_AUTH_PASSWORD` are GitHub environment secrets. The deploy workflow uploads them as Worker secrets in the same version as the code. They're never vars, repository content or build output.
- **Rate limiting:** a Workers rate-limit binding (`AUTH_RATE_LIMITER`, 120 requests per 60 seconds per client IP) runs before credentials are checked. Over the limit, every request, including the correct password, gets 429.
- **Forwarding:** the gateway removes `Authorization` and `Cookie` before forwarding to the private registration Worker or the assets.
- **Build marker:** the deploy sets `STAGING_BUILD` to the source commit. The gateway exposes it as `X-Staging-Build` only after sign-in, so hosted checks can wait, bounded, for the new version.
- **Removed:** `worker/access-jwt.ts`, the Access variables, `verify-access.ts`, and the bootstrap/protected deploy modes.

## Consequences

- **Pro:** no Zero Trust dependency.
- **Pro:** the full signed-in hosted checks run in CI.
- **Pro:** one fewer dashboard step.
- **Con:** a shared credential, with no MFA, no per-person audit or revocation, and no logout.
- **Con:** enforcement moves from Cloudflare's edge into our code, guarded by unit tests and hosted checks.
- **Con:** unauthenticated traffic runs the Worker and counts towards the Free-plan limits. Exhaustion fails closed.
- **Con:** brute-force protection is approximate (per location), so it relies on long random passwords.
- **Revisit** before any real customer data, any wider tester group, or production (WP-09).

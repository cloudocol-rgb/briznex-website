# ADR-002: Cloudflare Workers Static Assets

- **Status:** Approved (D8)
- **Date:** 2026-12-07

## Context

Cloudflare is the chosen platform; static asset requests are free and unlimited.

## Decision

Deploy `out/` as an assets-only Worker with `html_handling: "drop-trailing-slash"` and `not_found_handling: "404-page"`.

## Consequences

Deployment needs separate authorisation (WP-09).

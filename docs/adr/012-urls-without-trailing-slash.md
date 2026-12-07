# ADR-012: URLs without trailing slash

- **Status:** Proposed (D17)
- **Date:** 2026-12-07

## Context

One canonical form.

## Decision

Lowercase, hyphenated, no trailing slash; canonical URLs and the sitemap match.

## Consequences

Cloudflare redirects `/x/` to `/x`.

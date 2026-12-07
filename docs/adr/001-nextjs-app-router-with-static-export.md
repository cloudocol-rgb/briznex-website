# ADR-001: Next.js App Router with static export

- **Status:** Approved (D1)
- **Date:** 2026-12-07

## Context

A marketing site with no runtime server needs: static HTML is fast, cheap and simple to host.

## Decision

Use Next.js App Router with `output: "export"` and `trailingSlash: false`.

## Consequences

No middleware, rewrites, `headers()` or ISR. Headers and redirects come from `_headers` / `_redirects` (WP-08).

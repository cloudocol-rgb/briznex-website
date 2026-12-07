# ADR-007: Typed content and claims register

- **Status:** Proposed (D45)
- **Date:** 2026-12-07

## Context

Prevent overclaiming before launch.

## Decision

Content lives in typed modules with claim IDs; a post-build guard blocks placeholders and forbidden claim terms.

## Consequences

Copy changes go through the claims register.

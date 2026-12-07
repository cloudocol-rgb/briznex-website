# ADR-005: pnpm, exact versions, minimum release age

- **Status:** Approved (D4, D48)
- **Date:** 2026-12-07

## Context

Reproducible, supply-chain-aware installs.

## Decision

pnpm via `packageManager`, `saveExact`, `engineStrict`, a frozen lockfile in CI, `minimumReleaseAge: 10080`.

## Consequences

The 7-day age is a review threshold, not proof of security.

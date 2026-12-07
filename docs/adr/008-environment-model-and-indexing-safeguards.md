# ADR-008: Environment model and indexing safeguards

- **Status:** Approved (D9)
- **Date:** 2026-12-07

## Context

Staging must never be indexed; robots.txt doesn't prevent indexing.

## Decision

Access protection, `X-Robots-Tag`, meta noindex outside production, and CI checks on the build output.

## Consequences

Production indexing is a separate approval (G13e).

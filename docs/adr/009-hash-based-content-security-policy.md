# ADR-009: Hash-based Content Security Policy

- **Status:** Proposed (D21)
- **Date:** 2026-12-07

## Context

A static export can't use nonces.

## Decision

Per-page SHA-256 hashes written into `_headers` after the build.

## Consequences

Implemented in WP-08; report-only on staging first.

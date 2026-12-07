# ADR-003: Separate Worker for lead capture

- **Status:** Proposed (D2)
- **Date:** 2026-12-07

## Context

Lead capture needs server-side validation, Turnstile and storage, isolated from the static site.

## Decision

A separate `briznex-forms` Worker with Turnstile, D1 and a notification outbox; it fails closed.

## Consequences

Built only in WP-07, after separate approval and privacy review.

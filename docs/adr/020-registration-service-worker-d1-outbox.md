# ADR-020: Registration service on Workers + D1 with a transactional outbox

- **Status:** Accepted for WP-07A (D122–D131)
- **Date:** 2026-12-07

## Context

Registrations must never be lost or overwritten, duplicates must not be revealed, spam must be resisted, and notifications must not hold personal data beyond what is needed. Volume is low. Nothing remote may be created in WP-07A.

## Decision

- A separate Worker package with a small module per concern.
- D1 with one migration. A new registration, its consent events and its notification outbox row are written in one atomic batch. A UNIQUE constraint provides duplicate protection.
- Turnstile and rate limiting sit behind interfaces. Simulated versions are allowed only in `local`.
- A Cron Trigger retries the outbox and applies the provisional retention periods. No Cloudflare Queue.
- Tests run on Node's built-in SQLite through a D1-compatible adapter, plus a workerd smoke test. No test framework or ORM.

## Consequences

- Delivery is at least once (idempotency key passed to the provider).
- Rate limiting is approximate per location.
- Production cannot accept registrations until privacy decisions are approved and a real provider is configured.
- WP-07B must create the resources in doc 15 §12 and replace the placeholder IDs.

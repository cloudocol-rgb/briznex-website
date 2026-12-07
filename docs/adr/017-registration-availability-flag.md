# ADR-017: Registration availability flag

- **Status:** Proposed (D77)
- **Date:** 2026-12-07

## Context

The form must never report a submission that didn't happen.

## Decision

`site.registrationAvailability` defaults to `closed`; while closed, no form element is rendered.

## Consequences

Opening requires WP-07 verified and counsel sign-off.

# ADR-017: Registration availability flag

- **Status:** Implemented (D77, D109, D110)
- **Date:** 2026-12-07

## Context

The form must never report a submission that didn't happen.

## Decision

`site.registrationAvailability` defaults to `closed`; while closed, no form element is rendered.

## Consequences

Opening requires WP-07 verified and counsel sign-off.

## Implementation (WP-05)

- `site.registrationAvailability` (`closed` | `open`) selects wording and destinations in `config/registration.ts`. Every CTA reads from there.
- The production output guard fails the build if the value isn't `closed` (until WP-07 changes that rule).
- The form component exists only as test-only UI (ADR-019).

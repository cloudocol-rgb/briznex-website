# ADR-019: Build-time isolation of test-only UI

- **Status:** Implemented (D111)
- **Date:** 2026-12-07

## Context

The registration form's states must be built and tested before WP-07. Production must never contain the form, the simulation controls or any data-collection path. A URL parameter, cookie or CSS toggle would still ship the code.

## Decision

- Development-only routes use the `*.preview.tsx` page extension. `next.config.ts` adds that extension only when `NEXT_PUBLIC_SITE_ENV` isn't `production`, so production builds never compile those routes or their client chunks.
- Each preview page also calls `notFound()` in production and sets noindex metadata.
- `scripts/check-output.ts` scans every exported `.html`, `.js` and `.txt` file in production. It fails on:
  - a `<form>` element
  - the test markers (`data-registration-form`, "Simulated outcome", "Registration form test")
  - any preview route
  - registration not being `closed`

## Consequences

- Staging and development builds include `/design-system` and `/early-access/test-form` (noindex).
- Production builds exclude them, and this is verified on every build.
- Moving the form into production is a deliberate WP-07 change: it moves the component out of the preview route and updates the guard rule.

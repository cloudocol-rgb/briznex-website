# ADR-006: Tailwind CSS v4 with three-tier tokens

- **Status:** Approved (D75)
- **Date:** 2026-12-07

## Context

Tokens must change without editing components.

## Decision

Primitives in `@theme static`, semantic roles in `@theme inline`, component custom properties in `:root`; the default palette is cleared.

## Consequences

Contrast tests read `tokens.css` directly.

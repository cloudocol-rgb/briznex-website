# ADR-015: Workspace layout

- **Status:** Proposed (D22)
- **Date:** 2026-12-07

## Context

The site and the future forms Worker share governance but deploy independently.

## Decision

pnpm workspace with `apps/web` (and later `workers/forms`).

## Consequences

Root scripts delegate to the web app.

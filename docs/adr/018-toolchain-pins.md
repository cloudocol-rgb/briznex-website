# ADR-018: Toolchain pins

- **Status:** Implemented (D78, D99)
- **Date:** 2026-12-07

## Context

Reproducible builds.

## Decision

Node 24.23.0 (`.nvmrc`, engines `>=24.12 <25`), pnpm 12.25.1, exact dependency versions recorded in `package.json` and the lockfile.

## Consequences

Upgrades happen in dedicated pull requests with the install-day checks.

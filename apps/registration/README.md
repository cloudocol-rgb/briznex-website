# @briznex/registration

Early-access registration service (Cloudflare Worker + D1). **WP-07A: local development and tests only.** No remote resources exist, and production registration is closed.

- Architecture, API contract, schema, configuration and costs: [`docs/15-registration-service.md`](../../docs/15-registration-service.md)
- Running it locally, migrations, recovery and erasure: [`docs/16-registration-runbook.md`](../../docs/16-registration-runbook.md)

| Command                                    | What it does                                         |
| ------------------------------------------ | ---------------------------------------------------- |
| `pnpm --filter @briznex/registration test` | Unit and contract tests (55)                         |
| `pnpm test:runtime`                        | workerd + local D1 smoke test (12 checks)            |
| `pnpm check:config`                        | Environment isolation check                          |
| `pnpm --filter @briznex/registration dev`  | Local Worker on :8787 (run `db:migrate:local` first) |

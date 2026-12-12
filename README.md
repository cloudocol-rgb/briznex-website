# Briznex website

Public marketing website for **Briznex**, business management software from Cloudocol Technologies, in development. The website is a fully static Next.js export intended for Cloudflare Workers Static Assets. The future SaaS application (`app.briznex.com`) is a separate project.

## Requirements

- Node.js 24.23.0 (see `.nvmrc`)
- pnpm 12.25.1 (pinned in `packageManager`; `corepack enable` will provide it)

## Commands

```bash
pnpm install --frozen-lockfile
pnpm dev            # local development at http://localhost:3000
pnpm build          # static export to apps/web/out, then the output guard
pnpm lint
pnpm typecheck
pnpm test           # Node's built-in test runner (website and registration service)
pnpm test:runtime   # registration Worker in workerd with a throwaway local D1
pnpm check:config   # registration environment isolation
pnpm release:dry-run  # production website: build, verify, readiness, wrangler --dry-run (needs the production variables)
pnpm format:check
```

Build-time configuration lives in `apps/web/.env.local` (see `.env.example`). Only `NEXT_PUBLIC_*` values exist, and they are public by design; never add secrets.

`NEXT_PUBLIC_SITE_ENV=production` requires `NEXT_PUBLIC_SITE_URL=https://briznex.com`. Every other environment is built with `noindex`.

## Structure

```
apps/web/
  src/app/            routes (static export); *.preview.tsx routes exist only outside production
  src/components/     ui/ (design-system components) and brand/ (provisional lockup)
  src/config/         validated public env and site facts
  src/content/        claims register and single-source FAQ
  src/styles/         tokens.css (authoritative design tokens) and globals.css
  src/fonts/          Inter v4.1 variable (SIL OFL 1.1)
  scripts/            post-build output guard
apps/web/wrangler.jsonc  production website Worker (static assets only; deploy only via pnpm release:production, docs/18)
apps/registration/    early-access registration Worker + D1 (local development only; docs/15, docs/16)
docs/                 requirements, architecture, design system, decisions, ADRs
```

## Status

WP-01 to WP-06 are done; WP-07A (local registration backend) is done. Registration stays closed on the public website: remote infrastructure (WP-07B), staging acceptance (WP-07C) and the privacy decisions still need approval. See `docs/10-development-roadmap.md`.

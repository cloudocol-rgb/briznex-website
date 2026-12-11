---
status: proposal (planning only; no DNS, redirect, migration or deployment change approved)
owner: product and engineering
approval_gate: G13 (production launch), separate domain approval
last_reviewed: 2026-12-09
---

# Domain architecture and production launch requirements

## Current state (observed 2026-12-09, read-only)

| Host | Observed | Notes |
|---|---|---|
| `briznex.com` | HTTP 308 redirect to `https://www.briznex.com/`; `server: Vercel`; HSTS `max-age=63072000` | Apex points at Vercel and redirects to www |
| `www.briznex.com` | HTTP 200; the live Briznex application (SPA titled "Briznex · Trade Operations"), public landing page plus `/signin` | All other paths render the app shell |
| `www.briznex.com/api/auth/me` | HTTP 403 with `cf-mitigated: challenge`, `cf-ray`, `server: Vercel` | Authentication API behind a Cloudflare bot challenge |
| `app.briznex.com` | Not checked | DNS-over-HTTPS lookups were blocked by this environment's network policy |
| Marketing staging | `briznex-web-staging.cloudocol-4b6.workers.dev` (Cloudflare Workers, static assets) | Serving `25a6783` |

**Not established:** the DNS provider and records (A/AAAA/CNAME/NS/MX/TXT), the registrar, which Cloudflare account (if any) proxies the zone, how Vercel and Cloudflare are layered, the application's cookie domain, OAuth or email links, and its data connections. These need someone with registrar, DNS, Vercel and Cloudflare access (Q-10, Q-11).

## Target architecture (proposed, D192)

| Host | Target | Condition |
|---|---|---|
| `briznex.com` | Official marketing website (Cloudflare Workers static assets) | After the application no longer depends on it |
| `www.briznex.com` | Alias of the marketing site, redirecting to `briznex.com` | **Only** after the application has migrated and old links are handled |
| `app.briznex.com` | The Briznex application (moved from www) | After a tested migration |

## What must be true before any change

1. **Inventory.** Record the registrar, DNS provider and every record for the zone, including MX, SPF, DKIM and DMARC so email is untouched. Record who controls Vercel and Cloudflare.
2. **Application dependencies.** Review the application's:
   - session cookie domain and attributes
   - authentication callbacks and any OAuth redirect URIs
   - password-reset, 2FA and invitation email links
   - CORS and CSP allow-lists, and Turnstile or bot-challenge hostnames
   - any hard-coded `www.briznex.com` URLs, webhooks or bank-import endpoints
3. **Data connections.** Confirm that no database, storage or third-party integration is bound to the hostname (for example allow-listed origins or signed URLs).
4. **Migration plan for the application.** Do it in this order:
   1. Add `app.briznex.com` to the application while www still works.
   2. Update cookies, callbacks and email templates.
   3. Test sign-in, 2FA, password reset and bank-statement import end to end on `app.`.
   4. Tell the application's users.
   5. Monitor.
   6. Add a www-to-app path redirect for application routes (`/signin` and others) for a transition period.
5. **Marketing launch.** Only after step 4:
   1. Attach `briznex.com` to the marketing Worker.
   2. Point www to it.
   3. Keep redirects for the application's old paths.
   4. Verify HSTS, canonical URLs, robots and the sitemap.
6. **Rollback.** Write down the exact DNS and Vercel settings before each step, so every step can be reverted.

## Production launch blockers

| ID | Blocker |
|---|---|
| B-01 | Company legal name, description and address |
| B-02 | Contact channel |
| B-03 | Privacy Notice and Terms |
| B-04 | Final wordmark and trademark search |
| B-06 | Registrar, DNS and Cloudflare ownership |
| B-07 | Launch approvers |
| **B-09** | This domain conflict and the application migration |
| **B-10** | Engineering evidence before any security or precision claim |
| R-57 | Registration rate limit (applies only if registration opens) |

**Superseded in part by docs/26 (WP-09, 2026-12-11):** the blockers are reclassified there (A/B/C), and a two-phase launch (D199) keeps the application untouched in Phase 1.

Registration stays closed. Until these are resolved, the marketing site is published only to the workers.dev staging preview.

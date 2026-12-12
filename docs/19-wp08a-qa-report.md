---
status: WP-08A complete (local verification only); awaiting acceptance
version: 1.0
owner: Engineering
approval_gate: Protected staging deployment and production release (separate)
last_reviewed: 2026-12-07
---

# WP-08A: final local quality assurance

Everything here was run locally:
- the production and staging static exports, served by `wrangler dev` with the real asset settings and `_headers`
- Chromium
- Lighthouse in the scratch area

**Nothing was deployed.** Cloudflare edge behaviour, other browser engines, real devices and screen readers are **Not Tested** unless a section says otherwise.

## 1. Defects found and fixed

| # | Defect | Evidence | Fix |
|---|---|---|---|
| D-1 | `/favicon.ico` 404 and a console error on every page (Best Practices 96) | Lighthouse baseline | Favicon set generated from the provisional "level b" symbol: `favicon.ico` (16 px small variant, 32 px standard), `icon.svg`, `apple-icon.png` (`scripts/brand/generate-icons.mjs`) |
| D-2 | Logo link: visible text "brıznex" (dotless ı) didn't match the accessible name "Briznex home" (axe `label-content-name-mismatch`, WCAG 2.5.3) | axe on all pages | Real "i" with its dot clipped by CSS. **Pixel-identical** at 4× in the header, footer and mobile header |
| D-3 | Features inventory table at 320–390 px broke "Category" mid-word and cut off "Beverages" | Screenshots | Decorative category column hidden below 640 px; figure description made width-independent |
| D-4 | Font was 344 KiB of the ~530 KiB page weight | Lighthouse | Inter subset to Latin, Latin Extended-A, punctuation, arrows and currency: 352 KB → 117 KB. Variable axes and `cv11`/`ss01` kept; coverage-checked against every character the site renders (`scripts/fonts/subset-inter.py`). Original OFL file kept unmodified (SHA-256 `693b77d4…429a8e3`) |
| D-5 | No security headers | Review | `out/_headers` generated on every build (§6) |
| D-6 | Features and About meta descriptions over 160 characters | SEO audit | Shortened to 159 and 155 characters; claims unchanged |

## 2. Release authorisation: verified, no circular hash

**Design:**
- The product owner approves a **source commit X**.
- A later **release commit Y** changes only `apps/web/release/production-release.json`, naming X.
- `BRIZNEX_RELEASE_COMMIT=X` must also be set in the deploy environment.

No file ever needs to contain its own commit's hash. The export manifest records the commit actually built (Y), and readiness proves Y differs from X **only** in the release file. The artefact is therefore built from exactly the approved source.

**Evidence:**

| Test | Result |
|---|---|
| `authorisation.test.ts` (3 tests on a real git history) | X then Y (release file only) passes. Any other change after approval fails. An unrelated history fails. A missing deploy confirmation fails |
| Authorised path in a local-only worktree | Synthetic Y (`c2a6846`, authorising `0fbe821`, never pushed, deleted): production build → **READY** → `wrangler deploy --dry-run` (70 files, no bindings) |
| Same worktree, confirmation missing or naming another commit | NOT READY |
| Real branch (`0fbe821`), unauthorised | Dry-run passes every check except authorisation; nothing uploaded |

No code change was needed beyond making `changedSince` testable against another repository.

## 3. Accessibility

**Tools:**
- axe-core 4.14.1 (WCAG 2.0/2.1/2.2 A and AA tags, plus best-practice), injected through DevTools so the site's CSP stays active
- the WP-05/06 Playwright verification: keyboard, focus, zoom, text spacing, forced colours, reduced motion, form semantics

| Check | Scope | Result |
|---|---|---|
| axe WCAG A/AA | 6 pages at 390 and 1280 px, open mobile menu, 7 test-form states | **0 violations** (22–26 rules pass per page) |
| axe best-practice | Same | 0 |
| axe "incomplete" | Homepage: hero SVG labels (axe can't resolve SVG backgrounds) | Measured manually: white on `neutral-900` and `neutral-900` on white = 17.25:1 |
| Text contrast | 6 pages × 5 widths, menu open and closed | 0 failures, minimum 6.87:1 |
| Overflow and reflow | 6 pages × 320, 375, 390, 768, 1024, 1280, 1440 | 0; 400% zoom 0 |
| Text resize | Real zoom 200% and 400%; default font size 32 px; root 200% | 0 overflow or clipping |
| Text spacing | 320 and 1280 | 0 |
| Keyboard | Tab walks (5–19 stops per page), menu, FAQ, form | Visible 2 px ring at every stop; 0 stops obscured by the sticky header; focus moves to `main` after mobile-menu navigation |
| Targets | All interactive elements | 0 under 24 × 24 px |
| Forced colours and reduced motion | Emulated | Boundaries kept; 0 transitions |
| Form | Labels, `autocomplete`, required, error summary focus, `aria-invalid`, disclosure auto-open, busy state, status and alert regions, checkbox states (24 px, unchecked by default) | Pass (automated) |
| Screen readers | NVDA, JAWS, VoiceOver, TalkBack | **Not Tested:** none is available in this environment |

The criterion-level register is `14-wcag-evidence-register.md`, updated with this evidence. **No WCAG conformance is claimed.**

## 4. Browser compatibility

| Engine or browser | 320 | 375 | 390 | 768 | 1024 | 1280 | 1440 | Notes |
|---|---|---|---|---|---|---|---|---|
| Chromium 1243 (Playwright) | Pass | Pass | Pass | Pass | Pass | Pass | Pass | Navigation, typography, illustrations, FAQ, form, CSP |
| Firefox | Not Tested | | | | | | | Engine not installed; this environment's rules forbid `playwright install` |
| WebKit / Safari | Not Tested | | | | | | | Same. WebKit automation would not equal Safari testing in any case |
| Real iOS and Android devices | Not Tested | | | | | | | — |

## 5. Performance (Lighthouse 13.6.0, local)

**Conditions:**
- Chromium 1243 headless.
- Mobile preset: simulated throttling, 150 ms RTT, about 1.6 Mbps, 4× CPU slowdown. Desktop preset also run.
- Production export served by `wrangler dev` on loopback, **without compression or HTTP/2**, so transfer sizes are upper bounds.
- Three runs per page and form factor. Three mobile runs ended in Lighthouse's own `NO_NAVSTART` trace error and are excluded.
- Build: after D-1, D-2, D-4 and D-5 (D-3 and D-6 came later and don't affect performance).

**Laboratory figures, not real-user Core Web Vitals.**

| Page | Form factor | Valid runs | Performance | FCP s | LCP s | TBT ms | CLS | SI s | Total KiB |
|---|---|---|---|---|---|---|---|---|---|
| / | Mobile | 2 | 99, 99 | 0.92 | 0.92 | 118 | 0 | 0.92 | 323 |
| / | Desktop | 3 | 100 ×3 | 0.26 | 0.26 | 14 | 0 | 0.26 | 338 |
| /features | Mobile | 2 | 98, 99 | 0.77 | 0.77 | 143 | 0 | 0.77 | 306 |
| /features | Desktop | 3 | 100 ×3 | 0.22 | 0.22 | 5 | 0 | 0.22 | 330 |
| /solutions | Mobile | 3 | 99, 99, 98 | 0.77 | 0.77 | 137 | 0 | 0.77 | 305 |
| /solutions | Desktop | 3 | 100 ×3 | 0.22 | 0.22 | 10 | 0 | 0.22 | 329 |
| /about | Mobile | 2 | 100, 99 | 0.77 | 0.77 | 99 | 0 | 0.77 | 304 |
| /about | Desktop | 3 | 100 ×3 | 0.21 | 0.21 | 4 | 0 | 0.22 | 327 |
| /early-access | Mobile | 3 | 100, 96, 99 | 0.77 | 0.77 | 107 | 0 | 0.77 | 313 |
| /early-access | Desktop | 3 | 100 ×3 | 0.22 | 0.22 | 13 | 0 | 0.22 | 328 |

- **Other categories:** Accessibility, Best Practices and SEO were 100 on every valid run.
- **Baseline for comparison:** homepage mobile 93 (TBT 307 ms, 533 KiB).
- **Resources per page:**
  - JavaScript 145 KiB, the Next.js and React runtime
  - CSS 10 KiB
  - font 115 KiB
  - no raster images; illustrations are inline SVG
- **Remaining opportunities:** about 30 KiB of unused JavaScript and 14 KiB of legacy polyfills, both from the framework. Accepted rather than re-architected.

## 6. Security review

**Headers** (`_headers`, applied by Workers Static Assets; verified in `wrangler dev`):

| Header | Value |
|---|---|
| Content-Security-Policy | `default-src 'self'`; `script-src 'self'` plus SHA-256 hashes of every inline script; `style-src 'self' 'unsafe-hashes'` plus hashes of the inline bar widths; `img-src 'self' data:`; `font-src 'self'`; `connect-src 'self'`; `frame-src 'none'`; `worker-src 'none'`; `object-src 'none'`; `base-uri 'self'`; `form-action 'self'`; `frame-ancestors 'none'`. No `'unsafe-inline'` or `'unsafe-eval'` |
| X-Content-Type-Options | `nosniff` |
| Referrer-Policy | `strict-origin-when-cross-origin` |
| Permissions-Policy | camera, microphone, geolocation, payment, USB and Topics disabled |
| X-Frame-Options | `DENY` (legacy companion to `frame-ancestors`) |
| Cross-Origin-Opener-Policy | `same-origin` |
| Cache-Control `/_next/static/*` | `public, max-age=31536000, immutable` |
| X-Robots-Tag | `noindex, nofollow` outside production only |

**Verification:**
- 0 CSP violations on every page and width, during client-side navigation, in the FAQ, and in every test-form state (staging CSP).
- The CSP **blocked** an injected inline script during testing, which is the intended behaviour.
- `_headers` itself is not served (404).
- Release verification fails if `_headers` is missing, weakened, or doesn't hash every inline script and style.

**Not added yet:**
- **HSTS:** add on `briznex.com` at launch (WP-09); `workers.dev` and the HTTPS-only edge make it moot before then.
- **Turnstile:** the page that eventually hosts the widget needs `https://challenges.cloudflare.com` in `script-src` and `frame-src` (doc 18 §11).

**Production export contents**, confirmed by release verification and searches:
- no test form, development routes, simulated tokens or registration API path
- no `NEXT_PUBLIC_REGISTRATION_API_URL`
- no credentials, secrets, backend code (registration or staging markers), `wrangler` files or `.release` manifest
- no unresolved placeholders

Registration stays closed (build, readiness and runtime guards unchanged).

## 7. Technical SEO

| Page | Title (characters) | Description (characters) | Canonical | Robots | H1 |
|---|---|---|---|---|---|
| / | Briznex \| Business management software for trading businesses (61) | 159 | https://briznex.com | index, follow | 1 |
| /features | Products, inventory and stock \| Briznex (39) | 159 | /features | index, follow | 1 |
| /solutions | For traders, wholesalers and distributors \| Briznex (51) | 149 | /solutions | index, follow | 1 |
| /about | About us \| Briznex (18) | 155 | /about | index, follow | 1 |
| /early-access | Early access \| Briznex (22) | 147 | /early-access | index, follow | 1 |
| 404 | Page not found \| Briznex | — | none | noindex | 1 |

- **Metadata:** Open Graph (title, description, URL, site name, `en_GB`, type) and `twitter:card=summary` on every page. **No `og:image`:** that needs an approved brand image (B-04), so it remains a recommendation.
- **Discovery:** sitemap lists exactly the 5 public URLs; `robots.txt` allows crawling and references it.
- **URL handling:** 307 redirects normalise `/page/`, `/page.html` and `/index.html`; unknown URLs return the custom 404 with status 404.
- **Links and images:** 89 internal links resolve. There are no `<img>` elements; SVGs are labelled `role="img"` or `aria-hidden`.
- **Indexing:** staging and development builds are `noindex` (HTML plus header).
- **Deliberately not added:** structured data (not needed and would require company facts) and Search Console.

## 8. Dependencies

| Item | Finding |
|---|---|
| R-16 (ESLint 9) | Unchanged: `eslint-plugin-react` 7.37.5, `-import` 2.32.0 and `-jsx-a11y` 6.10.2 still only support ESLint ≤ 9 |
| `minimatch` low advisory | Fix 11.0.10 was published 2026-11-30 19:39 UTC, **6 days 21 hours** before this review, so it fails the 7-day policy. It becomes eligible from 2026-12-07 19:39 UTC; apply then with an override, as a separate change |
| Wrangler 4.169.1, workerd, miniflare (`ws` override) | Unchanged; `pnpm audit --prod` clean |
| New repository dependencies | None. QA tools (Lighthouse 13.6.0, axe-core 4.14.1, fonttools 4.60.1 and brotli 1.1.0) were installed only in the scratch area, under the maturity policy. `qa/wp08a-audit.mjs` documents how to re-run |

## 9. UX acceptance (implemented site)

These were reviewed against the approved design on readable desktop (1280 px) and mobile (390 px at 2×) screenshots of every page:
- header, navigation and pre-launch messaging
- typography and spacing
- illustrations
- the closed early-access panel and the FAQ

Only defects D-2 (identical appearance) and D-3 were corrected; no redesign.

## 10. Remaining manual and Cloudflare edge tests

- Screen readers (NVDA, JAWS, VoiceOver on macOS and iOS, TalkBack), voice control, and Windows High Contrast on hardware.
- Firefox, Safari (macOS and iOS) and real Android devices.
- At the Cloudflare edge:
  - `_headers` application
  - compression, HTTP/2 and HTTP/3, cache headers
  - 404 and trailing-slash handling
  - the behaviour of an assets-only Worker with no routes
  - custom-domain routing and HSTS
- Real-user Core Web Vitals after launch.
- Protected staging: Access, Turnstile widget accessibility and CSP, registration end-to-end (WP-07C).

## 11. Launch-readiness checklist

| Item | Status |
|---|---|
| Production website configuration and release safeguards | Done (doc 18) |
| Release authorisation verified (authorised and unauthorised paths) | Done (local) |
| axe-core, keyboard, zoom, reflow and contrast (Chromium) | Done, 0 open issues |
| Security headers, CSP | Done (local) |
| Performance ≥ 95 (lab, local) | Done (mobile 98–100 median, desktop 100) |
| Technical SEO | Done; `og:image` pending a brand asset |
| Screen-reader and cross-browser testing | **Open** |
| Edge verification | **Open** (needs deployment) |
| B-01 company legal name, address and description | **Open** |
| B-02 contact email | **Open** |
| B-03 Privacy Notice and Terms | **Open** |
| B-04 outlined wordmark and trademark search | **Open** |
| WP-09 custom domain, DNS, HSTS, Search Console | **Open, not authorised** |
| Product owner release approval of a specific commit | **Open** |

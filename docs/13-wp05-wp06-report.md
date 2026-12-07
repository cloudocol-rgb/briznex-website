---
status: Implemented; awaiting acceptance
version: 1.0
owner: Engineering
approval_gate: WP-05/WP-06 acceptance (product owner)
last_reviewed: 2026-12-07
---

# WP-05 and WP-06 implementation report

The early-access experience and the supporting pages are built on `claude/affectionate-brown-ko18b1`. The baseline was `29b0ee6`.

Registration stays **closed**. No registration backend, data collection, analytics, deployment, Contact page or legal pages were added. No dependencies were added or changed.

## 1. Registration availability (D109)

`src/config/registration.ts` is the only source of early-access wording. `site.registrationAvailability` selects one of two states:

| State | CTA | Status line | Destination |
|---|---|---|---|
| `closed` (current) | Learn about early access (compact: Early access) | Early-access registration opens later. | `/early-access` |
| `open` (after WP-07 only) | Get Early Access | Free to register. No obligation. | `/early-access#register` |

These places all read from that module:
- the header CTA
- the mobile menu CTA
- the homepage hero CTA and status line
- the homepage early-access section and its closed panel
- the `/early-access` page
- the footer "Early access" link

`navigation.test.ts` asserts the closed wording.

A production build **fails** if registration is not `closed` (`check-output.ts`; tested by flipping the flag).

## 2. Routes

| Route | Production | Staging/dev | Indexing (production) | In sitemap |
|---|---|---|---|---|
| `/` | Yes | Yes | index, follow | Yes |
| `/features` | Yes | Yes | index, follow | Yes |
| `/solutions` | Yes | Yes | index, follow | Yes |
| `/about` | Yes | Yes | index, follow | Yes |
| `/early-access` | Yes (closed panel, no form) | Yes | index, follow | Yes |
| 404 (`404.html`) | Yes | Yes | noindex | No |
| `/early-access/test-form` | **Not built** | Yes (noindex, nofollow) | — | No |
| `/design-system` | **Not built** | Yes (noindex) | — | No |
| `/sitemap.xml`, `/robots.txt` | Yes | Yes | — | — |

Outside production, every page is `noindex, nofollow` and robots.txt doesn't reference the sitemap (ADR-008).

**Deferred (not built, not linked):** `/contact`, `/privacy`, `/terms` and pricing (B-01 to B-03).

## 3. Navigation architecture (D112)

- **Header:** "Briznex home" logo, then Features · Solutions · About, then the registration CTA.
  - `aria-current="page"` on the current item, plus an Indigo underline (desktop) or Indigo text (mobile).
  - The CTA carries `aria-current` on `/early-access`.
- **Mobile menu (< 1024 px):** a disclosure, not a modal.
  - Escape closes it and returns focus to the menu button.
  - It closes when the viewport reaches desktop width.
  - **Choosing a link moves focus to `<main>`** (D117). Before this fix, focus fell to `<body>` and the next Tab press landed unpredictably.
- **Footer:** Product (Features, Solutions, Early access) and Company (About). No Contact, Legal or Pricing links.
- **Homepage contextual links:**
  - Product direction → `/features`
  - Segments → `/solutions`
  - About → `/about`
  - FAQ "More questions" → `/early-access#faq`
  - Early access → `/early-access`
  - Section anchors (`#product`, `#solutions`, `#about`, `#faq`, `#early-access`) are kept.
- **404:** "Go to the homepage", plus links to Features, Solutions, About and Early access.

## 4. Pages

| Page | Composition | Content source and claims |
|---|---|---|
| `/early-access` | Intro; "What registration will mean" (shared offer list); who it's for (link to Solutions); closed panel `#register`; full FAQ `#faq` (12 approved items; data-handling and deletion answers withheld until CL-11 and the contact address are approved) | `content/early-access.ts`: CL-01–08, CL-10; `faqFor('early-access')` |
| `/features` | Intro (states "not yet available"); three alternating capability rows with labelled concept figures A/B/C; questions we're exploring; where Briznex is heading (vision, no modules named); what it doesn't include today | `content/features.ts`: CL-01, 03–06, 12 |
| `/solutions` | Four segments, each with its own glyph, situation and a description list: why product information matters · why stock visibility matters · where Briznex is starting · what we want to learn. "Also exploring" (retail, import/export). One route, no per-segment pages | `content/solutions.ts`: CL-02–06, 12 |
| `/about` | Story (approved narrative); who's building it (Cloudocol relationship only); principles (dark section, shared with the homepage); where we are now; where we're starting (Nepal, international) | `content/about.ts`: CL-01, 03–06, 09, 10, 12. No company description, legal name, address, contact or team |
| 404 | H1, explanation, home button, recovery links | — |

**Content tests (`home.test.ts`):**
- every page uses only publishable claims
- feature intent wording is used
- solutions segments don't repeat each other
- the About page contains no unresolved company details
- the "not included" billing sentence is the only allowlisted billing mention outside the FAQ

## 5. Test-only registration form (D111, ADR-019)

**Location:** `components/early-access/EarlyAccessForm.tsx` and `TestFormHarness.tsx`. They are imported only by `app/early-access/test-form/page.preview.tsx`.

**Build-time isolation:**
- `next.config.ts` removes the `preview.tsx` page extension when `NEXT_PUBLIC_SITE_ENV=production`, so the route and its client chunk are never compiled.
- The page also calls `notFound()` in production, as a second barrier.
- No URL parameter, cookie or CSS toggle exists.

**Fields:**
- Required: Full name, Email address, Business name, Business type (native select).
- Optional, in a native `<details>` "Add optional business information": phone and challenge (500-character limit).

**Consent:** privacy acknowledgement (required) and marketing (optional). Both are **unchecked by default**, and marketing is never required.

**Validation:** `lib/registration.ts` is shared with the future server contract and covered by unit tests. Personal email addresses (Gmail, Yahoo, Outlook) are accepted.

**States** (synthetic data; simulated with an in-memory timer; nothing is sent, stored or logged):

| State | Behaviour |
|---|---|
| Default | All fields empty |
| Focus | 2 px Indigo ring |
| Validation errors | Error summary is focused; each link moves focus to its field. Errors are tied to fields with `aria-invalid` and `aria-describedby` |
| Optional-field error | The disclosure opens automatically |
| Submitting | `aria-busy`, `aria-disabled` button, "Registering…"; repeat submissions are ignored; a `role="status"` region announces the change |
| Success | Focus moves to the "You're registered." heading |
| Duplicate | Identical confirmation (no enumeration, D57) |
| Submission failure | `role="alert"` banner is focused; entered values are kept |
| Network failure | `role="alert"` banner is focused; entered values are kept |

The harness's "Simulated outcome" select chooses the outcome. "Reset form" remounts the form.

**Production evidence:**
- `check-output.ts` rejects any `<form>`, the markers `data-registration-form`, `Simulated outcome` and `Registration form test`, any preview route, and open registration. It scans every exported `.html`, `.js` and `.txt` file.
- **Negative test:** running the production guard over a staging export fails with 16 findings, including the test-form JS chunk.
- Production export: 7 HTML files; 0 matches for the form markers, field IDs, "Registering…" or `validateRegistration`. `/early-access/test-form` returns 404.

## 6. Component changes

| Component | Change |
|---|---|
| `HeaderShell` | Real routes, `aria-current`, registration CTA, focus to `<main>` after a menu link |
| `Button` | `current` prop sets `aria-current="page"` |
| `Field`, `Checkbox` | Optional `hint`/`error` typed for `exactOptionalPropertyTypes` |
| `ConceptBoard` | Split into `RecordCard`, `LevelsCard`, `InventoryCard` and `ConceptFigure` (labelled `role="img"` boards) for reuse on `/features`. Inventory table uses fixed layout (no scrolling inside `role="img"`). Record text may shrink |
| New | `PageIntro`, `OfferList`, `RegistrationStatus`, `EarlyAccessForm` (test-only), `TestFormHarness` (test-only); `lib/metadata.ts` |
| `globals.css` | `body { overflow-wrap: break-word }` and `:where(.grid) > * { min-width: 0 }` (D116) |

No new colours, gradients, animations or dependencies were added.

## 7. SEO

| Page | Title | Canonical |
|---|---|---|
| `/` | Briznex \| Business management software for trading businesses | https://briznex.com |
| `/features` | Products, inventory and stock \| Briznex | https://briznex.com/features |
| `/solutions` | For traders, wholesalers and distributors \| Briznex | https://briznex.com/solutions |
| `/about` | About us \| Briznex | https://briznex.com/about |
| `/early-access` | Early access \| Briznex | https://briznex.com/early-access |
| 404 | Page not found \| Briznex | none (noindex) |

- Every page has a unique description and Open Graph title, description and URL.
- Every page has one H1 and no skipped heading levels.
- The early-access title deliberately avoids "Get early access" while registration is closed.
- The default description now ends "Early-access registration opens later." (D118).

## 8. Responsive results (production export, Chromium)

Page heights in px at each width; overflow, contrast failures and targets under 24 px were measured at every width.

| Page | 320 | 375 | 768 | 1280 | 1440 | Overflow | Contrast failures | Targets < 24 px |
|---|---|---|---|---|---|---|---|---|
| `/` | 7057 | 6540 | 5668 | 4342 | 4342 | 0 | 0 (min 6.87) | 0 |
| `/features` | 4437 | 3960 | 3346 | 2513 | 2513 | 0 | 0 | 0 |
| `/solutions` | 4579 | 4180 | 3085 | 2402 | 2402 | 0 | 0 | 0 |
| `/about` | 2668 | 2572 | 1969 | 1690 | 1690 | 0 | 0 | 0 |
| `/early-access` | 3010 | 2710 | 2418 | 2161 | 2161 | 0 | 0 | 0 |
| 404 | 1094 | 1024 | 1046 | 976 | 976 | 0 | 0 | 0 |

The mobile menu is open at 320, 375 and 768 px, with 0 overflow and 0 contrast failures.

**Issues found and fixed:**
- **`/features` at 320 px overflowed by 29 px.** The inventory table's minimum width stretched the grid column. Fixed with `minmax(0,1fr)` and a fixed table layout.

### Text resize and zoom (1.4.4 and 1.4.10), measured separately

| Method | Result |
|---|---|
| Browser zoom 200% (1280 window = 640 CSS px, DPR 2) | 0 overflow, 0 clipping, all pages |
| Browser zoom 400% (1280 window = 320 CSS px, DPR 4) | 0 overflow (after fix) |
| Chromium default font size 32 px (`Page.setFontSizes`) at 1280 and at 320 | 0 overflow (after fix) |
| Root font-size 200% override at 1280 and at 320 | 0 overflow (after fix) |
| Text spacing (1.4.12) at 320 and 1280 | 0 overflow, 0 clipping |
| Informative: 200% zoom on a 375 phone (188 CSS px) | 0 overflow |

**Investigation of 320 px + 200% text (R-19):**
- **Cause:** single long words ("Distributors", "Wholesalers", "Basmati rice 25 kg") at doubled size were wider than 280 px. Because grid items default to `min-width: auto`, the whole column grew past the viewport.
- **Fix (D116):** words now wrap (`overflow-wrap: break-word`) and grid items may shrink (`min-width: 0`).
- **Result:** all five pages and the 404 now have 0 overflow under every method above. R-19 is closed.

## 9. Link verification

- `check-links.ts`: 89 internal links on 5 production pages resolve; 127 links on 7 staging pages resolve.
- Every header, footer, CTA and contextual link was checked against `publicRoutes` (`navigation.test.ts`).
- No links to Contact, Privacy, Terms or Pricing.

## 10. WCAG 2.2 A/AA review

**Evidence comes from automated Chromium checks (Playwright) on the static exports, plus DOM inspection.** No screen reader, Safari, Firefox, real device or axe-core run was available in this environment. Every row's assistive-technology and cross-browser confirmation is **pending (WP-08)**. **This is not a conformance claim.**

"Site" means the production pages. "Test form" means the isolated staging route only; it isn't public.

| Criterion | Site | Test form | Evidence |
|---|---|---|---|
| 1.1.1 Non-text Content | Pass | Pass | Concept figures are `role="img"` with a label; other SVGs `aria-hidden`; 0 unmarked SVGs on 6 pages |
| 1.2.1–1.2.5 | NA | NA | No media |
| 1.3.1 Info and Relationships | Pass | Pass | Landmarks; one H1 per page, no skipped levels; `dl` on Solutions; labels with `for`; fieldset and legend for the checkboxes; 0 broken ID references |
| 1.3.2 Meaningful Sequence | Pass | Pass | DOM order matches visual order (alternating rows use CSS `order` only from `lg`, keeping text first) |
| 1.3.3 Sensory Characteristics | Pass | Pass | No shape or position instructions |
| 1.3.4 Orientation | Pass | Pass | No orientation lock (inspection) |
| 1.3.5 Identify Input Purpose | NA | Pass | `autocomplete` name / email / organization / tel; `type=email`, `type=tel` |
| 1.4.1 Use of Color | Pass | Pass | Errors carry an icon and text; current page has an underline as well as colour; links are underlined or positioned |
| 1.4.2 Audio Control | NA | NA | — |
| 1.4.3 Contrast (Minimum) | Pass | Pass | 6 pages × 5 widths plus menu: 0 failures, minimum 6.87:1. Form at 320 px including errors: 0 failures |
| 1.4.4 Resize Text | Pass | Pass | Real zoom 200%; default font size 32 px; root 200%: 0 overflow or clipping |
| 1.4.5 Images of Text | Pass | Pass | Logo only |
| 1.4.10 Reflow | Pass | Pass | 320 px and 400% zoom: 0 overflow on every page and on the form with errors |
| 1.4.11 Non-text Contrast | Pass | Pass | Input and checkbox border `#81899B` 3.51:1; focus ring 6.87:1; checked state Indigo fill |
| 1.4.12 Text Spacing | Pass | Pass | 0 overflow or clipping at 320 and 1280 |
| 1.4.13 Content on Hover or Focus | NA | NA | — |
| 2.1.1 Keyboard | Pass | Pass | Full Tab walks (5–19 stops per page); menu; FAQ and form disclosures; Space toggles checkboxes |
| 2.1.2 No Keyboard Trap | Pass | Pass | Walks complete; Escape closes the menu |
| 2.1.4 Character Key Shortcuts | NA | NA | — |
| 2.2.1 / 2.2.2 | NA | NA | No time limits or moving content |
| 2.3.1 Three Flashes | Pass | Pass | None |
| 2.4.1 Bypass Blocks | Pass | Pass | Skip link on all 5 pages; Enter focuses `main` |
| 2.4.2 Page Titled | Pass | Pass | Unique titles (section 7) |
| 2.4.3 Focus Order | Pass | Pass | Logical order. Focus moves to `main` after a mobile-menu link (fixed in D117); to the error summary, alert banner or confirmation heading in the form |
| 2.4.4 Link Purpose | Pass | Pass | Descriptive link text |
| 2.4.5 Multiple Ways | **Pass** (was NA) | — | Five pages: header nav on every page, footer nav, contextual links between related pages, 404 recovery links |
| 2.4.6 Headings and Labels | Pass | Pass | — |
| 2.4.7 Focus Visible | Pass | Pass | Every Tab stop at 320 and 1280: 2 px ring |
| 2.4.11 Focus Not Obscured (Minimum) | Pass | Pass | 0 stops hidden under the sticky header (checked with `elementFromPoint`) |
| 2.5.1 / 2.5.4 / 2.5.7 | NA | NA | — |
| 2.5.2 Pointer Cancellation | Pass | Pass | Native activation |
| 2.5.3 Label in Name | Pass | Pass | Accessible names start with the visible text |
| 2.5.8 Target Size (Minimum) | Pass | Pass | 0 targets under 24 px; checkboxes 24 × 24 with the label as part of the target |
| 3.1.1 Language of Page | Pass | Pass | `en-GB` |
| 3.1.2 Language of Parts | NA | NA | — |
| 3.2.1 On Focus | Pass | Pass | No change of context on focus |
| 3.2.2 On Input | **NA** (was Pass) | Pass | The site has no input controls. Correction: the previous report counted this as Pass |
| 3.2.3 Consistent Navigation | Pass | Pass | Shared header and footer on every page |
| 3.2.4 Consistent Identification | Pass | Pass | One registration label set (D109) |
| 3.2.6 Consistent Help | NA | NA | No help mechanism is published (contact withheld, B-02) |
| 3.3.1 Error Identification | NA | Pass | Text errors per field plus a summary |
| 3.3.2 Labels or Instructions | NA | Pass | Persistent labels; "(optional)"; hints; intro line |
| 3.3.3 Error Suggestion | NA | Pass | Format examples in the messages |
| 3.3.4 Error Prevention (Legal, Financial, Data) | NA | NA | A registration of interest isn't a legal or financial commitment (to confirm in the WP-07 privacy review) |
| 3.3.7 Redundant Entry / 3.3.8 Accessible Authentication | NA | NA | Single step, no authentication |
| 4.1.2 Name, Role, Value | Pass | Pass | Native controls; menu button `aria-expanded` with a changing name; `aria-invalid`, `aria-busy`, `aria-disabled` |
| 4.1.3 Status Messages | NA | Pass (programmatic) · **announcement Not Tested** | `role="status"` (Registering…) and `role="alert"` banners exist in the DOM. Actual screen-reader announcement is untested |

**Site (55 A/AA criteria):** 31 Pass, 24 Not Applicable, 0 Fail. **Every Pass is automated only; assistive-technology confirmation is pending for all of them.**

**Test form (staging only):** 1.3.5, 3.2.2 and 3.3.1–3.3.3 are Pass. 4.1.3 is programmatic Pass, with announcement Not Tested.

### Review of the previous "31 Pass / 24 NA / 0 Not Tested" result (doc 12)

| Previous result | Review now |
|---|---|
| "0 Not Tested" | **Misleading.** Screen-reader, cross-browser and axe-core testing had not been done. This report marks that confirmation as pending for every row |
| 3.2.2 Pass | **Corrected to NA.** No input controls on the public site |
| 2.4.5 NA | **Now Pass.** The site has multiple pages |
| 1.4.4 | Was based only on a root font-size override. Now also verified with real zoom and the browser's default font size |
| 1.4.10 | Now also verified at 400% zoom |

### Not Tested (requires tools or people not available here)

- NVDA, JAWS, VoiceOver (macOS and iOS) and TalkBack:
  - names and roles
  - announcement of the "Registering…" status, the alert banners and the focused error summary
  - route-change announcements
- Safari and Firefox rendering; real iOS and Android zoom; Windows High Contrast on real hardware (only Chromium forced-colours emulation was run).
- axe-core, scheduled for WP-08.

### Other automated checks

| Check | Result |
|---|---|
| Reduced motion | 0 elements with transitions or animations |
| Forced colours (emulated) | Closed panel keeps a solid border; buttons keep their boundaries |
| External requests | 0 |
| Storage and cookies | 0 localStorage, 0 sessionStorage, 0 cookies |
| Console errors | 0 |
| 404 | HTTP 404 status from the local server that mimics Workers `404-page` |

## 11. Automated gates

| Gate | Result |
|---|---|
| `pnpm format:check` | Pass |
| `pnpm lint` | Pass (ESLint 9.39.5; R-16 unchanged) |
| `pnpm typecheck` | Pass |
| `pnpm test` | 55/55 pass (up from 43). New: registration validation, registration state and CTA consistency, page claims, production isolation |
| Staging build | Pass: 9 HTML; 127 links resolve |
| Production build | Pass: 7 HTML; 89 links resolve; isolation guard passes |
| Negative guard tests | Staging export under the production guard: fails (16 findings). Registration open in production: fails |
| `pnpm audit --prod` | No known vulnerabilities |
| `pnpm audit` (all) | 1 low: `minimatch` 11.0.6–11.0.9 (GHSA-3924-r96c-gp9w), reached only through the ESLint toolchain. Not shipped. Not upgraded (no dependency changes authorised); R-20 |

## 12. Known limitations

- **Duplicate robots meta tag on 404.** The 404 page has two robots meta tags, both noindex: Next.js adds one and the page metadata adds the other. This is harmless.
- **Desktop client-side navigation.** Focus stays on the persistent header link. The Next.js route announcer announces the new title (seen in the DOM; not verified with a screen reader).
- **Placeholder privacy text in the test form.** The form's privacy acknowledgement refers to a Privacy Notice that doesn't exist yet (B-03). It's test-only; the final wording comes from counsel in WP-07.
- **Untested hosting behaviour.** Cloudflare's real 404 handling and trailing-slash behaviour are untested (WP-09). Verification used a local server that mimics them.

## 13. Proposed WP-07 scope (for approval; not started)

1. **Prerequisites (owner, legal):**
   - Privacy Notice and consent wording from counsel (B-03, D36, D37)
   - retention periods, including the D57 repeat-submission log
   - contact address (B-02)
   - email provider (B-05)
   - Cloudflare account ownership (B-06)
2. **Worker:** `POST /api/early-access` per `07-implementation-specs.md` (spec 8.6):
   - Origin, size and content-type checks; honeypot
   - schema validation reusing `lib/registration.ts` rules
   - Turnstile Siteverify (fails closed)
   - rate limit
   - D1 transaction
   - same response for duplicates
3. **D1 migrations:** `registrations`, `consent_events` and a minimal `repeat_submissions` table. Production and staging databases are separate.
4. **Notifications:** outbox plus Cron retry; minimal payload (D38, D39).
5. **Client:** connect `EarlyAccessForm` to the endpoint.
   - It moves out of `*.preview.tsx` only once every item above is verified on staging.
   - The open state renders the form on `/early-access#register`.
   - The output guard's "registration open" rule becomes "open only with the endpoint configured".
6. **Security tests** (8.6 list), staging end-to-end test, privacy review sign-off, runbook.
7. **Needs separate authorisation:** Cloudflare resources, Turnstile keys, email provider account, any cost. Staging deployment needs WP-09 authorisation.

## Addendum (WP-07A, 2026-12-07)

**Accessibility totals withdrawn.** The §10 totals (31 Pass / 24 NA) are superseded by `14-wcag-evidence-register.md`. That register separates Automated, Manual and Partial evidence and records what WP-08 must still test. No conformance is claimed.

**Test form connected to the local registration service** (browser run against `wrangler dev` with local D1; synthetic data):

| State | Result |
|---|---|
| Client validation | Error summary focused; 0 API calls |
| Server validation (65-character local part) | Same summary and messages; field marked invalid |
| Submitting | `aria-busy`, "Registering…" announced; a repeat click was ignored |
| Success | Confirmation heading focused; 1 row; privacy and marketing consent events; outbox sent |
| Duplicate (changed details, marketing unticked) | Identical confirmation; stored data unchanged |
| Closed (service restarted with registration closed) | Alert focused: "Registration isn't open yet, so your details weren't saved."; values kept |
| Network failure (service stopped) | Network alert focused; values kept |
| Other checks | 0 reflow issues at 320 px with errors; 0 external requests; marketing and privacy unchecked by default |

A regression run of the full WP-05/06 browser verification on the new builds found no issues.

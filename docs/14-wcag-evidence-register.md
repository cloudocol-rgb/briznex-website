---
status: Current; replaces the result summary in 13-wp05-wp06-report.md §10
version: 1.0
owner: Engineering
approval_gate: WP-08 accessibility sign-off
last_reviewed: 2026-12-07
---

# WCAG 2.2 A/AA evidence register

**This register records evidence, not conformance.** Briznex does **not** claim WCAG 2.2 Level AA conformance.

The earlier total of "31 Pass / 24 Not Applicable" (docs 12 and 13) counted every criterion with positive evidence as Pass. That hid how thin the evidence was: it came only from Chromium automation plus the developer's own inspection. This register replaces those totals.

## Evidence categories

| Category | Meaning |
|---|---|
| **Automated** | A scripted check in Chromium (Playwright) measured the criterion's testable aspect across the stated pages and widths |
| **Manual** | The developer inspected markup, copy or screenshots. This is not an independent review |
| **Partial** | Some aspects are verified (automated or manual). Others need assistive technology, other browsers or real devices |
| **Not Tested** | No evidence exists |
| **Not Applicable** | The site has no content of this kind |
| **Failure** | A confirmed failure. None are open (three found in WP-05/06 were fixed and re-verified) |

**Scope:**
- **Public site:** `/`, `/features`, `/solutions`, `/about`, `/early-access`, the 404 page, the header, the mobile menu and the footer, in production exports.
- **Test form:** the isolated `/early-access/test-form` page (staging and local builds only; never public). Evaluated separately.

**Tools used:** Playwright with Chromium 1280/320 and device scale factor 1, 2 and 4 (zoom); the CDP `Page.setFontSizes` command; forced-colours and reduced-motion emulation.

**Not used anywhere:** screen readers (NVDA, JAWS, VoiceOver, TalkBack), Safari, Firefox, real phones or tablets, Windows High Contrast on hardware, axe-core, or an independent reviewer.

## Public site

| Criterion | Evidence | What was verified | Evidence still required in WP-08 |
|---|---|---|---|
| 1.1.1 Non-text Content | Partial | `role="img"` figures have labels; decorative SVGs are `aria-hidden` (automated count) | Screen reader reading of concept-figure descriptions; independent review that descriptions are adequate |
| 1.2.1–1.2.5 | Not Applicable | No audio or video | — |
| 1.3.1 Info and Relationships | Partial | Landmarks, one H1, no skipped heading levels, lists, `dl`, no broken ID references (automated) | Screen reader navigation by headings and landmarks |
| 1.3.2 Meaningful Sequence | Partial | DOM order compared with layout (manual) | Screen reader reading order on `/features` alternating rows |
| 1.3.3 Sensory Characteristics | Manual | Copy contains no shape, colour or position-only instructions | Independent content review |
| 1.3.4 Orientation | Partial | No orientation lock in CSS (manual) | Real-device rotation |
| 1.3.5 Identify Input Purpose | Not Applicable | No inputs on public pages | — |
| 1.4.1 Use of Color | Manual | Current page has an underline as well as colour; links are underlined or clearly positioned | Independent review |
| 1.4.2 Audio Control | Not Applicable | — | — |
| 1.4.3 Contrast (Minimum) | Automated | Every visible text node on 6 pages at 5 widths, menu open and closed: minimum 6.87:1 | Re-run in WP-08 with axe-core; Safari/Firefox spot check |
| 1.4.4 Resize Text | Automated | Real zoom 200% and 400%, default font size 32 px, root 200%: 0 overflow or clipping (Chromium) | Safari and Firefox zoom; iOS and Android text size |
| 1.4.5 Images of Text | Manual | Only the logo | — |
| 1.4.10 Reflow | Automated | 320 CSS px and 400% zoom: 0 horizontal overflow | Real phones |
| 1.4.11 Non-text Contrast | Partial | Input and checkbox borders 3.51:1, focus ring 6.87:1 (measured) | Icon-only states in forced colours on hardware |
| 1.4.12 Text Spacing | Automated | Overrides at 320 and 1280: 0 overflow or clipping | — |
| 1.4.13 Content on Hover or Focus | Not Applicable | — | — |
| 2.1.1 Keyboard | Automated | Scripted Tab walks on every page; menu, FAQ and disclosure operated by keyboard | Manual keyboard pass in Safari and Firefox |
| 2.1.2 No Keyboard Trap | Automated | Walks complete; Escape closes the menu | — |
| 2.1.4 Character Key Shortcuts | Not Applicable | — | — |
| 2.2.1 / 2.2.2 | Not Applicable | No time limits or moving content | — |
| 2.3.1 Three Flashes | Manual | No animation beyond 150 ms transitions | — |
| 2.4.1 Bypass Blocks | Automated | Skip link visible on focus on 5 pages; focus moves to `main` | Screen reader announcement |
| 2.4.2 Page Titled | Automated | Unique titles (automated); descriptive (manual) | — |
| 2.4.3 Focus Order | Partial | Scripted order matches layout; focus moves to `main` after a mobile-menu link | Screen reader route-change announcement (Next.js announcer present in the DOM only) |
| 2.4.4 Link Purpose | Manual | Link text reviewed | Independent review |
| 2.4.5 Multiple Ways | Manual | Header nav, footer nav and contextual links on every page | — |
| 2.4.6 Headings and Labels | Manual | Headings reviewed | Independent review |
| 2.4.7 Focus Visible | Automated | 2 px ring at every Tab stop, 320 and 1280 | Safari and Firefox |
| 2.4.11 Focus Not Obscured (Minimum) | Automated | 0 stops under the sticky header (`elementFromPoint`) | Safari and Firefox |
| 2.5.1 / 2.5.4 / 2.5.7 | Not Applicable | — | — |
| 2.5.2 Pointer Cancellation | Manual | Native links and buttons only | — |
| 2.5.3 Label in Name | Partial | Accessible names start with visible text (DOM) | Voice control (Voice Control, Dragon) |
| 2.5.8 Target Size (Minimum) | Automated | 0 targets under 24 × 24 px | — |
| 3.1.1 Language of Page | Automated | `lang="en-GB"` | — |
| 3.1.2 Language of Parts | Not Applicable | — | — |
| 3.2.1 On Focus | Partial | No context change seen during scripted walks | Screen reader pass |
| 3.2.2 On Input | Not Applicable | No input controls on public pages | — |
| 3.2.3 Consistent Navigation | Manual | Shared header and footer components | — |
| 3.2.4 Consistent Identification | Manual | One registration label set (D109) | — |
| 3.2.6 Consistent Help | Not Applicable | No help mechanism yet (contact withheld) | Re-assess when contact details are published |
| 3.3.1–3.3.4, 3.3.7, 3.3.8 | Not Applicable | No forms on public pages | Re-assess when registration opens |
| 4.1.2 Name, Role, Value | Partial | Native elements; menu `aria-expanded` and name changes (DOM) | Screen reader exposure of states |
| 4.1.3 Status Messages | Not Applicable | No status messages on public pages | — |

**Public site summary (55 criteria):**

| Category | Count |
|---|---|
| Automated | 12 |
| Manual | 10 |
| Partial | 9 |
| Not Tested | 0 |
| Not Applicable | 24 |
| Failure | 0 |

No criterion counts as fully verified until the WP-08 evidence is added. Screen-reader and cross-browser testing is **Not Tested** for every criterion.

## Test form (isolated; not public)

| Criterion | Evidence | What was verified | Evidence still required |
|---|---|---|---|
| 1.3.1 Info and Relationships | Partial | Labels with `for`; fieldset and legend; error text linked by `aria-describedby` | Screen reader |
| 1.3.5 Identify Input Purpose | Automated | `autocomplete` name / email / organization / tel; input types | — |
| 1.4.1 Use of Color | Manual | Errors use an icon and text as well as colour | — |
| 1.4.10 Reflow | Automated | 320 px and 400% zoom with errors shown: 0 overflow | Real phones |
| 2.1.1 Keyboard | Automated | Tab order; Space toggles checkboxes; Enter opens the disclosure | Manual keyboard pass |
| 2.4.3 Focus Order | Automated | Focus goes to the error summary, the alert banner or the confirmation heading, for both simulated and local-service responses (WP-07A) | Screen reader |
| 3.3.1 Error Identification | Partial | Client and server errors share one summary and per-field messages | Screen reader announcement of the focused summary |
| 3.3.2 Labels or Instructions | Manual | Persistent labels, "(optional)", hints | — |
| 3.3.3 Error Suggestion | Manual | Format examples in messages | — |
| 3.3.4 / 3.3.7 / 3.3.8 | Not Applicable | Single step; no authentication; registration of interest (to confirm in privacy review) | — |
| 4.1.2 Name, Role, Value | Partial | `aria-invalid`, `aria-busy`, `aria-disabled`, checkbox states (DOM) | Screen reader |
| 4.1.3 Status Messages | Partial | `role="status"` ("Registering…") and `role="alert"` exist and update; **announcement Not Tested** | NVDA, VoiceOver and TalkBack announcement log |

## WP-08 test plan (minimum)

1. **Screen readers:**
   - NVDA with Firefox and with Chrome, on Windows
   - VoiceOver with Safari, on macOS and iOS
   - TalkBack with Chrome, on Android
   - Cover every page and the form's states.
2. **axe-core** run on every page and form state.
3. **Safari and Firefox:** keyboard, zoom and focus checks.
4. **Windows High Contrast** on hardware.
5. **Independent content review:** 1.1.1, 1.3.3, 2.4.4 and 2.4.6.
6. Record results in this register, changing categories only when evidence exists.

## WP-08A evidence update (2026-12-07)

**New evidence:**
- axe-core 4.14.1, with the WCAG 2.0, 2.1 and 2.2 A/AA tags and the site's CSP active. **0 violations** on:
  - 6 pages at 390 and 1280 px
  - the open mobile menu
  - 7 test-form states
- Reflow at 7 widths (320–1440 px).
- Manual contrast measurement of the hero SVG labels (17.25:1).

Full details are in `19-wp08a-qa-report.md` §3.

**Defect fixed:** 2.5.3 Label in Name. axe found that the logo's visible text "brıznex" (dotless ı) didn't match its accessible name. A real "i" with a clipped dot now renders identically.

**Category changes (public site):**

| Criterion | Before | Now | Why |
|---|---|---|---|
| 1.1.1 Non-text Content | Partial | Partial | axe: SVG and `role="img"` rules pass. Still needs a screen reader and an independent review of the descriptions |
| 1.3.1 Info and Relationships | Partial | Partial | axe: landmark, list, heading and ARIA rules pass. Screen reader pending |
| 1.4.3 Contrast (Minimum) | Automated | Automated | Own scan plus axe; SVG labels measured manually |
| 1.4.10 Reflow | Automated | Automated | Now 7 widths including 390 and 1024 |
| 2.5.3 Label in Name | Partial | Partial | Defect found and fixed; axe now passes. Voice control still untested |
| 4.1.2 Name, Role, Value | Partial | Partial | axe ARIA rules pass. Screen reader pending |

**Totals unchanged:** 12 Automated, 10 Manual, 9 Partial, 24 Not Applicable, 0 open failures. Screen readers are still **Not Tested**.

**Criteria that still need manual or assistive-technology evidence before any conformance statement:**

| Type of evidence | Criteria |
|---|---|
| Screen reader | 1.1.1, 1.3.1, 1.3.2, 2.4.3 (route-change announcement), 3.2.1, 4.1.2; form: 3.3.1, 4.1.3 |
| Voice control | 2.5.3 |
| Real devices | 1.3.4, 1.4.4 and 1.4.10 on iOS and Android |
| Windows High Contrast on hardware | 1.4.11 |
| Independent content review | 1.1.1, 1.3.3, 2.4.4, 2.4.6 |
| Firefox and Safari | All Automated rows |

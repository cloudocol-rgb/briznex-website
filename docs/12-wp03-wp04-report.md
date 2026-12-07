---
title: WP-03 and WP-04 implementation report
status: complete (awaiting acceptance)
version: 1.0
last_reviewed: 2026-12-07
---

# WP-03 and WP-04 implementation report

## Summary

- **WP-03:** global layout — skip link, sticky header with desktop navigation and a mobile menu island, `<main>` target, footer.
- **WP-04:** the approved eight-section homepage, built from `src/content/home.ts` and the single FAQ source.
- Everything is server-rendered except `HeaderShell` (the mobile menu, about 1 KB of logic).
- Registration stays closed: no form, no submit button and no data collection.

## Component inventory

| Component | File | Type | Notes |
|---|---|---|---|
| SkipLink | `components/layout/SkipLink.tsx` | Server | First focusable element; moves focus to `#main` |
| SiteHeader | `components/layout/SiteHeader.tsx` | Server | Lockup, desktop nav, header CTA |
| HeaderShell | `components/layout/HeaderShell.tsx` | **Client** | Mobile menu disclosure: aria-expanded/controls, Escape restores focus, link choice and desktop breakpoint close it, compact CTA hidden while open and below 360 px |
| SiteFooter | `components/layout/SiteFooter.tsx` | Server | Suppresses Legal group and copyright until approved |
| Hero, BusinessChallenges, ProductDirection, Segments, Approach, AboutBriznex, HomeFaq, EarlyAccess | `components/home/HomeSections.tsx` | Server | One component per section |
| HeroIllustration | `components/home/HeroIllustration.tsx` | Server | Inline SVG, `role="img"` + description; labels from 640 px, keys + legend below |
| ConceptBoard | `components/home/ConceptBoard.tsx` | Server | Sample product names only; bars illustrative; one image with full description |
| SegmentGlyph, KeyChip | `components/home/*` | Server | Decorative (`aria-hidden`) |
| Navigation config | `config/navigation.ts` | — | Only exported destinations |
| Homepage content | `content/home.ts` | — | Claim IDs per block |

## Section completion

| # | Section | Status | Notes |
|---|---|---|---|
| 1 | Hero | Complete | Approved headline and description (D91); CTAs to `#early-access` and `#product` |
| 2 | Business challenges | Complete | Three columns, Indigo level markers |
| 3 | Core product direction | Complete | Keyed list + concept board; bars disclosed as illustrative (D93) |
| 4 | Target segments | Complete | Four columns with glyphs and dividers |
| 5 | Our approach | Complete | Dark tokens; Indigo 300 markers and focus |
| 6 | About Briznex | Complete with suppression | Company description omitted until approved (B-01) |
| 7 | FAQ | Complete | Five home items from `content/faq.ts` |
| 8 | Early access | Complete (closed state) | Offer statements + "Registration isn't open yet."; WP-05 adds the page and form |

## Deviations from the high-fidelity design

| Deviation | Reason |
|---|---|
| Nav "Features", "Solutions", "About" link to homepage sections (`/#product`, `/#solutions`, `/#about`) | Those pages are WP-06; no broken links or empty pages |
| "Contact" nav item, footer Contact link, Legal group and copyright line not rendered | No approved contact route, legal documents or legal name (B-01 to B-03) |
| "Explore Briznex" (S3), "See who Briznex is for" (S4), "About us" (S6) and "More questions" (S7) links omitted | Their destinations don't exist yet; they return with WP-06/WP-05 |
| Early access shows the closed panel instead of the form | D77; WP-07 not authorised |
| Early-access intro reads "…When registration opens, this is what it will mean:" | Honest framing while closed |
| Compact header CTA hidden below 360 px | Keeps the header within 320 px under user text-spacing overrides (1.4.12) |
| Prototype container queries replaced by viewport breakpoints (sm 640, md 768, lg 1024) | F-13 |
| Concept cards no longer clip overflow; card headers wrap | 200% text resize (1.4.4) |
| Default 404 body (custom 404 is WP-06) | Status 404 verified |

## Responsive results (measured on the static export)

| Width | Page height | Overflow | Text contrast | Targets < 24 px |
|---|---|---|---|---|
| 320 | 6,771 px | 0 (menu open: 0) | 78 nodes, 0 fail, min 6.87 | 0 |
| 375 | 6,287 px | 0 (menu open: 0) | 78 nodes, 0 fail | 0 |
| 640 (1280 at 200% zoom) | 5,671 px | 0 | 0 fail | 0 |
| 768 | 5,408 px | 0 (menu open: 0) | 0 fail | 0 |
| 1280 | 4,177 px | 0 | 78 nodes, 0 fail | 0 |
| 1440 | 4,177 px | 0 | 0 fail | 0 |

Screenshots: `home-{320,375,768,1280,1440}-{full,first-screen}.png` and `home-375-menu-open.png` were captured during verification. They're not committed; they're in the session scratchpad.

## WCAG 2.2 A/AA findings (implemented homepage, 2026-12-07)

Evidence comes from automated browser checks (Playwright/Chromium) on the static export, plus DOM inspection. **This is not a conformance claim.** Screen-reader, real-device, Safari/Firefox and axe-core testing are scheduled for WP-08.

| Criterion | Result | Evidence |
|---|---|---|
| 1.1.1 Non-text Content | Pass | Hero SVG and concept board are `role="img"` with descriptions. 12 decorative SVGs are `aria-hidden` |
| 1.2.1–1.2.5 Time-based media | Not Applicable | No media |
| 1.3.1 Info and Relationships | Pass | banner, 3 named navs, main, contentinfo. 24 headings, one H1, no skips. Lists for groups. Native details |
| 1.3.2 Meaningful Sequence | Pass | DOM order equals visual order |
| 1.3.3 Sensory Characteristics | Pass | No shape/position-only instructions |
| 1.3.4 Orientation | Pass | No orientation lock |
| 1.3.5 Identify Input Purpose | Not Applicable | No form fields while registration is closed |
| 1.4.1 Use of Color | Pass | Links identifiable by position/underline; no colour-only meaning |
| 1.4.2 Audio Control | Not Applicable | — |
| 1.4.3 Contrast (Minimum) | Pass | 10 runs (6 widths, menu open/closed): 0 failures, minimum 6.87:1 |
| 1.4.4 Resize Text | Pass | Root font 200% (all type is rem) at 1280 px: 0 overflow, 0 clipping. Was "Not tested" in the prototype audit |
| 1.4.5 Images of Text | Pass | Logo exempt; no other text images |
| 1.4.10 Reflow | Pass | 320 px: 0 horizontal overflow, menu open or closed |
| 1.4.11 Non-text Contrast | Pass | Focus ring 6.87 (7.95 on dark); secondary button border 3.51; menu button identified by a 17:1 icon |
| 1.4.12 Text Spacing | Pass | Overrides at 320/375/1280: 0 overflow, 0 clipping (after the 360 px header fix) |
| 1.4.13 Content on Hover or Focus | Not Applicable | — |
| 2.1.1 Keyboard | Pass | Full tab walk (15–18 stops), menu Enter/Space, FAQ Enter |
| 2.1.2 No Keyboard Trap | Pass | Walk cycles through the page; Escape closes the menu |
| 2.1.4 Character Key Shortcuts | Not Applicable | — |
| 2.2.1 / 2.2.2 | Not Applicable | No timing or moving content |
| 2.3.1 Three Flashes | Pass | No flashing |
| 2.4.1 Bypass Blocks | Pass | Skip link visible on focus; Enter moves focus to `main` |
| 2.4.2 Page Titled | Pass | "Briznex \| Business management software for trading businesses". Was "Not tested" before |
| 2.4.3 Focus Order | Pass | Recorded order follows layout |
| 2.4.4 Link Purpose (In Context) | Pass | All links descriptive; in-page targets have matching headings |
| 2.4.5 Multiple Ways | Not Applicable | One content page at present. Was "Not tested"; re-evaluate in WP-06 |
| 2.4.6 Headings and Labels | Pass | — |
| 2.4.7 Focus Visible | Pass | Every stop at every width: 2 px ring ≥ 3:1 |
| 2.4.11 Focus Not Obscured (Minimum) | Pass | 5 widths × full walk: 0 hidden or partly hidden. 12 anchor targets clear of the header |
| 2.5.1 / 2.5.4 / 2.5.7 | Not Applicable | — |
| 2.5.2 Pointer Cancellation | Pass | Native activation |
| 2.5.3 Label in Name | Pass | Visible text included in accessible names |
| 2.5.8 Target Size (Minimum) | Pass | 0 targets under 24 px. Footer "About" is 42 × 44 |
| 3.1.1 Language of Page | Pass | `lang="en-GB"` |
| 3.1.2 Language of Parts | Not Applicable | — |
| 3.2.1 / 3.2.2 | Pass | No context change on focus or input |
| 3.2.3 Consistent Navigation | Pass | Shared header/footer components |
| 3.2.4 Consistent Identification | Pass | — |
| 3.2.6 Consistent Help | Not Applicable | No help mechanism published yet (contact withheld) |
| 3.3.1–3.3.8 | Not Applicable | No form on the site (WP-05) |
| 4.1.2 Name, Role, Value | Pass | Native elements. Menu button exposes expanded state and a changing name |
| 4.1.3 Status Messages | Not Applicable | No status messages on the current site |

**Summary (55 A/AA criteria):** 31 Pass, 0 Fail, 24 Not Applicable, 0 Not Tested. The three criteria marked "Not tested" in the prototype audit (1.4.4, 2.4.2, 2.4.5) are now Pass, Pass and Not Applicable.

**Additional checks:**
- Reduced motion: transitions ≈0 s.
- Forced colours: buttons keep visible boundaries and the focus ring stays solid 2 px (Chromium emulation).
- Zero external requests, zero storage, zero cookies.

**Known limitation (P3):** 200% root text at a 320 px viewport overflows. This goes beyond WCAG 1.4.4, which doesn't require text resize at the 320 px reflow width.

## Automated gates (actual results)

| Gate | Result |
|---|---|
| `pnpm install --frozen-lockfile` | Pass (no dependency changes) |
| `pnpm format:check` | Pass |
| `pnpm lint` | Pass (ESLint 9.39.5, R-16 unchanged) |
| `pnpm typecheck` | Pass |
| `pnpm test` | 43/43 pass. New: content claims, D91 copy, illustrative bars, closed registration, navigation destinations, link checker |
| Staging build | Pass; output guard 4 HTML files |
| Production build | Pass; output guard 3 HTML files; preview route excluded |
| Internal links (`scripts/check-links.ts`) | 40 internal links on 2 pages resolve |
| `pnpm audit --prod` | No known vulnerabilities |

**Deferred to WP-08:** a committed Playwright + axe suite (needs dependency approval), Lighthouse/Core Web Vitals, screen readers, real devices, Safari/Firefox, Windows High Contrast, CSP/headers.

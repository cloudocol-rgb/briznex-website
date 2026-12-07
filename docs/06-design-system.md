---
title: Design system: tokens and components
status: approved-preliminary
version: 1.0
owner: Briznex product owner (Cloudocol Technologies)
approval_gate: G7 / G8
last_reviewed: 2026-12-07
sources: Phase 8 sections 8.2–8.3; UX and WCAG revision addenda
---

# Design system: tokens and components

> This document was consolidated in WP-01 from the approved planning records (Phases 0–8 and the UX/WCAG revisions). Later decisions supersede earlier text: where this file and `docs/08-decision-register.md` disagree, the decision register wins; where values disagree with `apps/web/src/styles/tokens.css`, the code wins and this file must be corrected in the same pull request.

> **Superseded content:** Deep Emerald (#146B52) and every Emerald-specific token are superseded by Precision Indigo #4650B3 (D68). The Phase 7 success colour #2B7A0B is superseded by #16803D (D70). The input border #8A92A3 is superseded by #81899B (D81). The Phase 8 type sizes are superseded by D82. The authoritative token values live in `apps/web/src/styles/tokens.css`.

## 8.2 Design token specification (Tailwind CSS v4)

**Principles:**
- Three tiers: primitive (raw scale), semantic (role), component (only where a size isn't expressible otherwise).
- Components use semantic tokens only.
- The brand is a scale, not a single hex: changing `--color-indigo-*` re-themes everything.
- Tailwind's default palette is cleared, so off-brand colours can't creep in.

**Measured contrast (WCAG 2.x):**

| Pair | Ratio |
|---|---|
| fg on surface / canvas | 17.25 / 16.25 |
| fg-secondary #475467 on surface / canvas | 7.69 / 7.24 |
| fg-muted #667085 on surface / canvas | 4.97 / 4.69 (only on these two grounds) |
| fg-inverse #F4F5F9 on dark | 15.83 |
| fg-inverse-muted #A9B0C3 on dark | 7.95 |
| Indigo 600 on surface / canvas / indigo-50 | 6.87 / 6.47 / 6.16 |
| Indigo 600 on dark | **2.51 (fails)** |
| Indigo 300 on dark | 7.95 |
| White on Indigo 600 / 700 / 800 | 6.87 / 9.08 / 11.18 |
| Link Indigo 700 on surface | 9.08 |
| Input border #8A92A3 on surface | 3.12 |
| Success #16803D on surface / success tint | 5.01 / 4.56 |
| Warning text #92400E on warning tint | 6.68 (border #B45309: 5.02) |
| Error #B42318 on surface / error tint | 6.57 / 6.05 |
| Info #2563EB on surface | 5.17 (reserved, not used on the marketing site) |
| Disabled label #667085 on #EEF0F5 | 4.36 (disabled controls are exempt; still legible) |

```css
/* src/styles/tokens.css — imported by globals.css after `@import "tailwindcss";` */
@theme {
  --color-*: initial;                       /* drop Tailwind's default palette */
  --color-white: #FFFFFF;  --color-black: #000000;  --color-transparent: transparent;  --color-current: currentColor;

  /* Primitive: Precision Indigo (600 is the fixed brand value) */
  --color-indigo-50:#F1F2FB; --color-indigo-100:#E3E6F7; --color-indigo-200:#C9CEF0; --color-indigo-300:#A4ADE4;
  --color-indigo-400:#7C87D4; --color-indigo-500:#5B67C4; --color-indigo-600:#4650B3; --color-indigo-700:#383F95;
  --color-indigo-800:#2E3478; --color-indigo-900:#252B5E; --color-indigo-950:#171B3D;
  /* Primitive: neutrals (cool, indigo-leaning) */
  --color-neutral-0:#FFFFFF; --color-neutral-25:#FBFBFD; --color-neutral-50:#F7F8FC; --color-neutral-100:#EEF0F5;
  --color-neutral-200:#E2E5EB; --color-neutral-300:#C5CAD5; --color-neutral-400:#8A92A3; --color-neutral-500:#667085;
  --color-neutral-600:#475467; --color-neutral-700:#344054; --color-neutral-800:#1F2537; --color-neutral-900:#151A2D; --color-neutral-950:#0E1120;
  /* Primitive: status */
  --color-green-600:#16803D; --color-green-50:#ECF7EF;
  --color-amber-600:#B45309; --color-amber-800:#92400E; --color-amber-50:#FFF7ED;
  --color-red-600:#B42318;   --color-red-700:#912018;   --color-red-50:#FEF3F2;
  --color-blue-600:#2563EB;  --color-blue-50:#EFF4FF;

  /* Typography */
  --font-sans: "Inter", ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif;
  --text-display: clamp(1.9375rem, 1.583rem + 1.771vw, 3rem);   --text-display--line-height: 1.08; --text-display--letter-spacing: -0.03em;  --text-display--font-weight: 660;
  --text-title:   clamp(1.875rem, 1.625rem + 1.25vw, 2.625rem); --text-title--line-height: 1.08;   --text-title--letter-spacing: -0.03em;    --text-title--font-weight: 660;
  --text-heading: clamp(1.5rem, 1.333rem + 0.833vw, 2rem);       --text-heading--line-height: 1.15; --text-heading--letter-spacing: -0.022em; --text-heading--font-weight: 640;
  --text-subheading: 1.0625rem; --text-subheading--line-height: 1.35; --text-subheading--letter-spacing: -0.01em; --text-subheading--font-weight: 620;
  --text-lede: 1.0625rem;  --text-lede--line-height: 1.55;   /* 1.1875rem from lg */
  --text-body: 1rem;       --text-body--line-height: 1.6;    /* 1.0625rem from lg */
  --text-label: 0.9375rem; --text-label--line-height: 1.4;   --text-label--font-weight: 600;
  --text-small: 0.875rem;  --text-small--line-height: 1.5;
  --text-caption: 0.8125rem; --text-caption--line-height: 1.45;   /* 13 px floor */
  --font-weight-regular:400; --font-weight-medium:500; --font-weight-semibold:600; --font-weight-bold:660; --font-weight-wordmark:680;

  /* Layout */
  --breakpoint-sm: 40rem; --breakpoint-md: 48rem; --breakpoint-lg: 64rem; --breakpoint-xl: 80rem;
  --container-content: 75rem;   /* 1200 */
  --container-prose: 40rem;     /* ~64ch */
  --radius-sm: 6px; --radius-md: 8px; --radius-lg: 12px; --radius-full: 9999px;
  --shadow-panel: 0 1px 2px rgb(21 26 45 / 0.04);
  --ease-standard: cubic-bezier(0.2, 0, 0, 1);
}

@theme inline {
  /* Semantic: foreground */
  --color-fg: var(--color-neutral-900);
  --color-fg-secondary: var(--color-neutral-600);
  --color-fg-muted: var(--color-neutral-500);            /* only on surface and canvas */
  --color-fg-inverse: #F4F5F9;
  --color-fg-inverse-muted: #A9B0C3;
  --color-fg-brand: var(--color-indigo-600);
  --color-fg-brand-inverse: var(--color-indigo-300);     /* brand, link and focus on dark */
  --color-fg-link: var(--color-indigo-700);
  /* Semantic: surfaces */
  --color-surface: var(--color-neutral-0);
  --color-canvas: var(--color-neutral-50);
  --color-surface-dark: var(--color-neutral-900);
  --color-surface-brand-subtle: var(--color-indigo-50);  /* selected or tinted, with fg-link text */
  /* Semantic: lines */
  --color-line: var(--color-neutral-200);                /* decorative hairlines only */
  --color-line-subtle: var(--color-neutral-100);
  --color-line-input: var(--color-neutral-400);          /* control boundary, 3.12:1 */
  --color-line-inverse: #2C3348;
  /* Semantic: actions and states */
  --color-action: var(--color-indigo-600);
  --color-action-hover: var(--color-indigo-700);
  --color-action-active: var(--color-indigo-800);
  --color-action-disabled: var(--color-neutral-100);
  --color-action-disabled-fg: var(--color-neutral-500);
  --color-selected: var(--color-indigo-600);
  --color-focus: var(--color-indigo-600);
  --color-focus-inverse: var(--color-indigo-300);
  --color-success: var(--color-green-600);  --color-success-surface: var(--color-green-50);
  --color-warning: var(--color-amber-800);  --color-warning-line: var(--color-amber-600); --color-warning-surface: var(--color-amber-50);
  --color-error: var(--color-red-600);      --color-error-strong: var(--color-red-700);   --color-error-surface: var(--color-red-50);
  --color-info: var(--color-blue-600);      --color-info-surface: var(--color-blue-50);   /* reserved */
}

/* Component tokens (plain custom properties; not utilities) */
:root {
  --header-h: 56px;  --header-h-lg: 64px;
  --control-h: 44px; --control-h-lg: 48px; --control-h-header: 40px;
  --input-h: 48px;   --textarea-min-h: 104px; --checkbox: 24px; --menu-button: 44px;
  --nav-row-h: 52px; --faq-row-h: 56px;
  --section-y: 3rem; --section-y-md: 4.5rem; --section-y-lg: 6rem;      /* 48 / 72 / 96 */
  --gutter: 1.25rem; --gutter-md: 2rem; --gutter-lg: 2.5rem;              /* 20 / 32 / 40 */
  --focus-width: 2px; --focus-offset: 2px; --focus-offset-input: 1px;
  --motion-fast: 150ms; --motion-spinner: 800ms;
}
@media (prefers-reduced-motion: reduce) { :root { --motion-fast: 0ms; } }
html { scroll-padding-top: 80px; }                       /* F-05 */
```

**Rules:**
- Spacing uses Tailwind's default `--spacing: 0.25rem` (4 px base).
- Grid: 1 column below `lg`; 12 columns with `gap-x-6` from `lg`.
- Section splits: 7/5 (hero), 4/8 (S4, S6, S7), 5 + 6 offset 1 (S3, S8).
- Verify the `@theme inline` and `--color-*: initial` syntax against the Tailwind v4 docs during WP-02. It isn't yet tested in a build.
- Font: `next/font/local` with `src/fonts/InterVariable.woff2` (the same unmodified v4.1 file, SHA-256 693b77d4…429a8e3), `display: "swap"`, `variable: "--font-inter"`.
  - The `--font-sans` stack starts with that variable.
  - `font-feature-settings: "cv11", "ss01"`.
  - `src/fonts/LICENSE.txt` (OFL) is committed beside it.

## 8.3 Component specifications

Server component by default. Only **two** client components: `MobileMenu` and `EarlyAccessForm`. Neither sets cookies or uses storage.

Every component:
- uses semantic tokens
- shows the focus ring (`outline-2 outline-offset-2 outline-focus`; `outline-focus-inverse` on dark)
- passes axe with 0 violations
- has no horizontal overflow at 320–1440

### Global layout

| Component | Purpose · structure | Props · variants · states | Responsive · keyboard · a11y | Acceptance | Type |
|---|---|---|---|---|---|
| RootLayout | `<html lang="en-GB">`, `<body>` with font variable; SkipLink, Header, `<main id="main">`, Footer; default metadata | `children` | Body text 16, then 17 from lg; `scroll-padding-top: 80px` | 1 main landmark; lang set; Inter served from the site's own origin, no third-party requests | Server |
| SkipLink | `<a href="#main">` as the first focusable element; visible on focus | none | Visible when focused, above the header; ≥ 44 px | First Tab press shows it; Enter moves focus into main | Server |
| Header | `<header>` sticky, 1 px line-subtle border, white 97% background; Lockup, DesktopNav, header CTA, MobileMenu | `currentPath`, `cta` (href switches to `#register` on /early-access) | 56 px, then 64 from lg; compact CTA "Early access" below lg; hidden while the menu is open (F-12) | Focused elements are never covered (F-05 test) | Server + MobileMenu island |
| Lockup | `<a href="/" aria-label="Briznex home">` + inline SVG (aria-hidden) | `variant: default \| inverse` | Symbol 26 px, then 24 below 360 px | Accessible name "Briznex home"; SVG wordmark (F-01) | Server |
| DesktopNav | `<nav aria-label="Main"><ul>` of 4 links | `items`, `currentPath` | lg and up only; 15/500, neutral-700 → neutral-900 on hover; current = `aria-current="page"` + 2 px `selected` underline | Current page announced; contrast ≥ 4.5 | Server |
| MobileMenu | `<button aria-expanded aria-controls="mobile-nav" aria-label>` (44 × 44, icon) + `<div id="mobile-nav" hidden>` with list + full-width CTA + status line | `items`, `cta` | Below lg. Disclosure, not a modal: in-flow panel, 52 px rows. Enter/Space toggles; Esc closes and returns focus to the button; closes after navigating; label "Open menu"/"Close menu" | Works without animation; with JS disabled, the footer still provides every link | **Client** (~1 KB) |
| Footer | `<footer>` with Lockup, tagline, endorsement, 3 `<nav aria-label>` groups with `<h2>`, pre-launch statement, © line | `legalName`, `contactEmail` (both required before publishing; F-02) | 2 columns, 3 from 360, brand + 3 from lg | No placeholder text in the production build | Server |
| Container | `<div class="mx-auto max-w-content px-[--gutter]">` | `size: content \| prose` | Gutters 20/32/40 | Content never exceeds 1200 px | Server |
| Section | `<section aria-labelledby>` with `py-[--section-y]` | `tone: surface \| canvas \| dark`, `id`, `labelledBy`, `divider` | 48/72/96 padding; `dark` switches text and focus tokens to inverse | Every section has a heading; dark tone passes 0 contrast failures | Server |

### Reusable UI

| Component | Structure | Variants · states | Tokens · sizes | Keyboard · a11y | Acceptance | Type |
|---|---|---|---|---|---|---|
| Button | `<a>` (navigation) or `<button>` (action), one component | `primary`, `secondary`, `inverse`; sizes `header` 40, `md` 44, `lg` 48; states hover, active, focus, busy (`aria-disabled`, spinner), disabled (`disabled`) | action / action-hover / action-active; secondary: surface + neutral-300 border + fg | Enter (and Space on button); visible focus; busy ignores repeat activation | Label contrast ≥ 4.5 in every state except disabled; ≥ 44 px target | Server |
| TextLink | `<a>` | `arrow` (600 weight, arrow in fg-brand that nudges 3 px, no motion under reduced motion), `inline` (fg-link, underlined, offset 3 px) | | Descriptive text; no "click here" | Inline links are always underlined | Server |
| Field | Wrapper: `<label for>`, optional hint `<p id>`, error `<p id>` above the control, control with `aria-describedby="hint error"` and `aria-invalid` | Shared by Input, Select, Textarea | 4 px gaps; label 15/600; hint 14 fg-secondary | Error announced through describedby; label clickable | Every control has a programmatic label; references resolve | Server markup (state set by the form) |
| Input | `<input>` with `autocomplete` and `inputmode` per field | default, hover (neutral-600 border), focus (2 px focus outline, 1 px offset), invalid (2 px error border + icon + message), read-only while busy | 48 px, 16 px text, radius md, line-input border | Native | No iOS zoom (16 px); border 3.12:1 | Server |
| Select | Native `<select>` with custom chevron | Same states as Input | 48 px | Native keyboard | First option "Select business type" with an empty value | Server |
| Textarea | `<textarea maxlength="500">` + counter `<p>` (not live; announced through describedby) | Same states | Minimum 104 px; vertical resize | Native | Counter accurate; maxlength enforced | Server |
| Checkbox | `<label class="grid">` wrapping a native `<input type="checkbox">` + rich text | checked, focus, invalid | 24 px; `accent-color: action` | Space toggles; the label text is part of the target | Target ≥ 24 px; label associated | Server |
| ErrorSummary | `<div role="alert" tabindex="-1">` with `<h3>` + `<ul>` of links to fields | Shown only after a failed submit | error-surface, error border, error-strong text | Receives focus; each link focuses its field | Focus lands on the summary; links work | Part of the form island |
| StatusMessage | `<div role="alert">` with icon + text | `error` (server), `warning` (network), `success` (confirmation panel: icon + `<h3 tabindex="-1">`) | Semantic surface, line and fg tokens | Announced; success heading receives focus | Never shown unless the matching state actually occurred | Part of the form island |
| Spinner | `<span aria-hidden>` inside the busy button; the label changes to "Registering…" | n/a | 16 px, 0.8 s; hidden under reduced motion | The label carries the meaning | No motion under reduced motion | Part of the form island |
| Disclosure | Native `<details><summary>` | `faq`, `card` (mobile offer terms) | 56 px rows; chevron rotates with motion-fast | Native Enter/Space; no JS | Works without JS; one component for both uses | Server |

### Marketing sections

| Section | Purpose and structure | Content source and claims | Responsive | Acceptance | Type |
|---|---|---|---|---|---|
| Hero | `<section>`: H1 (display), lede (states "now in development"), CTA row (primary lg + secondary lg), status line "Free to register. No obligation.", decorative LevelField (aria-hidden) | `content/home.ts` hero; CL-01, CL-02, CL-03, CL-04–06, CL-08 | 7/5 from lg; pattern band 96 px (132 from md) below lg; CTAs full width below 480 | One H1; LCP element is text; no images | Server |
| LevelField | Decorative bars on a 6-column hairline grid; 2 Indigo 600 bars + 2 Indigo 200 | none | 4 bars below lg, 10 from lg | aria-hidden; no text; no figures | Server |
| BusinessChallenges | H2 + 3 items (H3 + p), hairline columns | `content/home.ts`; conditional "If…" wording; no claims | Stacked, then 3 columns from md | No market statistics | Server |
| ProductDirection | Intro (with the pre-launch qualifier) + keyed list A/B/C + ConceptSheet (sticky from lg) + arrow link | CL-03–06 | List then sheet; zone B hidden below 640 | Every capability uses intent wording; the qualifier is present | Server |
| ConceptSheet | `<figure>` containing `role="img"` with a full description; tag "Illustrative concept"; zones A (record), C (stock levels), B (inventory table); figcaption "Illustrative concept. Not the final product." | Product catalogue, inventory and stock levels only | 1 column, 2 from md | No numbers, names or metrics; label and caption always visible | Server |
| Segments | Heading column + 2×2 hairline grid | CL-02; one line per segment | Single list, 2 columns from 640 | Content differs per segment; no claims | Server |
| Approach | Dark section with H2 + 3 principles | Principles (intent) | 3 columns from md | Inverse tokens only; 0 contrast failures | Server |
| AboutBriznex | 4/8 split: H2 + lede + approved company description + link | CL-09, CL-10; **company description required** (F-02) | Stacked below lg | No placeholder in production | Server |
| FAQ | H2 + Disclosure list | `content/faq.ts`, single source; items tagged `home` and/or `early-access` | Stacked below lg | Home shows 5 items; the early-access page shows all approved items; identical wording | Server |
| EarlyAccess | Offer terms (full from lg; short sentence + Disclosure below lg) + EarlyAccessForm panel | CL-08 (exact approved terms) | 5/6+1 from lg | Each term appears once per section; "paid subscription" stated | Server + form island |
| EarlyAccessForm | `<form novalidate>` with Field × 6 + 2 checkboxes + submit; states as in the prototype | Approved fields D31; consent wording pending legal (F-02) | One column | See 8.6. **Production: closed state until WP-07** (F-03) | **Client** |

**EarlyAccessForm states (production):**

| `availability` | Behaviour |
|---|---|
| `closed` (default until WP-07 is verified) | Renders the offer terms and "Registration isn't open yet" with an approved contact route (or none if no address is approved). **No form element is rendered.** |
| `open` | Client validation mirrors the server rules. Submit → busy (aria-busy, repeat clicks ignored). Then one of: 201 → confirmation with focus on its heading; 400 → errors mapped to fields and the summary focused; 403 or 429 → error banner; 5xx or network → error or warning banner, with entered data kept. Duplicate → same confirmation as new. |

## Component specification deltas (supersede 8.3 where they conflict)

- **Header:** 60/72 px; CTA 44 px; `scroll-padding-top: 88px`.
- **Hero:** 6/6 columns from lg. `HeroConcept` is a server component with inline SVG, `role="img"` plus aria-label, and a figcaption holding the legend and caption.
- **ProductDirection:** `ConceptBoard` with cards A (record), C (levels), B (inventory table, hidden below sm); `.track` uses display:block.
- **Segments:** `<ul>`; each `<li>` has an aria-hidden glyph, an H3 and a problem statement. 4 columns with left hairlines from lg; 2 columns from sm.
- **EarlyAccessForm:**
  - Required: name, email, business, type.
  - `<details>` holds phone and note.
  - Checkboxes for privacy (required) and marketing (optional).
  - `<p role="status" aria-live="polite">` sits outside the form.
  - Focus moves to the summary on error and to the confirmation H3 on success.
  - `closed` state renders the panel only.
- **Tokens 8.2:** `--color-line-input: #81899B`. The type tokens change per D82.

## Final UX round deltas (2026-12-07)

- **Checkbox (D94):** `.bx-checkbox` in `globals.css`.
  - 24 px, radius 6.
  - Unchecked: white, 1.5 px `line-input` border.
  - Hover: `line-strong` border.
  - Checked: `action` fill with a white tick, hover `action-hover`.
  - Focus-visible: 2 px `--focus-color` ring.
  - Disabled: `neutral-100` fill and `neutral-300` border.
  - Error: 2 px `error` border with `aria-invalid`.
  - Forced colours fall back to `appearance:auto`.
- **Secondary button (D95):** `line-input` border; hover `line-strong` + `canvas`; active `neutral-100`.
- **Inline links on dark surfaces:** `in-[.tone-dark]:text-fg-brand-inverse` (Indigo 300). Indigo 700 would be 2.0:1.
- **Read-only styling** applies to inputs and textareas only. Chromium matches `select` and checkboxes as `:read-only`.
- **Focus colour** is the component token `--focus-color`, switched to Indigo 300 inside `.tone-dark`.

## Layout components (WP-03)

- **SkipLink:** fixed and off-screen until focused.
- **SiteHeader / HeaderShell:** sticky, 60/72 px. The client island handles the mobile disclosure; the compact CTA is hidden while the menu is open and below 360 px.
- **SiteFooter:** brand column plus navigation groups from `config/navigation.ts`; only approved items are rendered.
- **Section `spacing="hero"`:** padding 36/48 · 56/64 · 72/80.
- **Button:** wraps by default (text resize); the header size stays on one line.

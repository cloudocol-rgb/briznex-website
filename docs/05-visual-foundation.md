---
title: Visual foundation and brand identity
status: approved-preliminary
version: 1.0
owner: Briznex product owner (Cloudocol Technologies)
approval_gate: G5 / G7
last_reviewed: 2026-12-07
sources: Phase 5; Phase 7; Phase 8 section 8.1
---

# Visual foundation and brand identity

> This document was consolidated in WP-01 from the approved planning records (Phases 0–8 and the UX/WCAG revisions). Later decisions supersede earlier text: where this file and `docs/08-decision-register.md` disagree, the decision register wins; where values disagree with `apps/web/src/styles/tokens.css`, the code wins and this file must be corrected in the same pull request.

> **Superseded content:** Deep Emerald (#146B52) and every Emerald-specific token are superseded by Precision Indigo #4650B3 (D68). The Phase 7 success colour #2B7A0B is superseded by #16803D (D70). The input border #8A92A3 is superseded by #81899B (D81). The Phase 8 type sizes are superseded by D82. Directions B and C are retained for reference only.

# PHASE 5: Brand Identity and Visual Foundation

These three directions are deliberately different. None copies or reproduces a reference site: each reference informs a principle, not a look. **None is final without your approval.**

**Shared across all directions** (from approved architecture and accessibility decisions):
- Tailwind breakpoints: `sm` 640 · `md` 768 · `lg` 1024 (navigation switches here) · `xl` 1280 · `2xl` 1536
- 4 px spacing base
- WCAG 2.2 AA
- Touch targets ≥ 44 px (above the 24 px minimum)
- Visible focus indicator ≥ 2 px with ≥ 3:1 contrast
- `prefers-reduced-motion` respected
- Lucide icons
- No stock "business people" photography
- No fabricated screenshots
- No full dashboard mock-ups
- Concept visuals always labelled

## Direction A: Premium Minimal ("Precision")

**Rationale.** Credibility comes from precision: excellent typography, exact alignment, restraint. It works without a product to show, because the design system *is* the product impression. Concept visuals are schematic: simple line diagrams of how products, stock and storage locations relate. These are clearly not screenshots.

**Personality:** precise, calm, confident, modern, international.

**Logo and wordmark concept:**
- Lowercase **"briznex"** in a tuned geometric sans.
- The **"x"** is built from two strokes that meet at a precise offset, suggesting exchange or trade.
- Symbol: a square monogram whose counter is formed by three stacked horizontal bars of decreasing length, suggesting stock levels.
- Monochrome first; the accent is used only in the symbol.
- Concept description only; a brand designer and trademark clearance are needed.

**Colour (all text pairs checked against WCAG):**

| Role | Values |
|---|---|
| Neutrals: Graphite | 0 `#FFFFFF` · 25 `#FAFAFB` · 50 `#F4F5F7` · 100 `#E9EBEF` · 200 `#D5D8DF` · 300 `#B4B9C4` · 400 `#8A909E` · 500 `#6B7180` · 600 `#515765` · 700 `#3B404C` · 800 `#262A33` · 900 `#16181D` · 950 `#0C0D10` |
| Primary: Ink Indigo (from the exploratory `#4650B3`) | 50 `#EEF0FB` · 100 `#DCE0F7` · 200 `#B9C0EF` · 300 `#8E98E2` · 400 `#6670D0` · 500 `#4650B3` · 600 `#3A43A0` · 700 `#2F3683` · 800 `#252B66` · 900 `#1B1F4A` |
| Secondary | The neutral scale itself; there's no second hue. Indigo-50/900 are used for occasional tinted or inverted sections |

**Checked contrast pairs:**
- Text 900 on white: 17.76
- Muted 600 on white: 7.24
- Subtle 500 on white: 4.88
- Indigo-600 on white: 8.43
- White on Indigo-600: 8.43
- Indigo-700 on Indigo-50: 9.36
- Input border 400 on white: 3.20 (meets the 3:1 non-text minimum)

**Semantic colours:**
- Success `#1E7F4F` (5.00)
- Warning `#A15C00` (5.19)
- Danger `#C2332F` (5.51)
- Info `#2F5FD0` (5.72)
- Each is paired with an icon and text; colour never carries meaning alone.

**Typography:**
- **Inter** (variable, OFL), self-hosted; Display optical size for headings.
- Tabular figures for numbers.
- No second typeface.

**Type scale:** responsive with `clamp()`; mobile → desktop sizes in px, then line height and letter spacing.

| Style | Mobile → desktop | Line height / tracking |
|---|---|---|
| H1 | 34 → 48 | 1.1 / −0.025em |
| H2 | 26 → 32 | 1.2 |
| H3 | 20 → 22 | 1.3 |
| H4 | 18 | 1.4 |
| Body-lg | 18 | 1.6 |
| Body | 16 | 1.6 |
| Small | 14 | 1.5 |
| Caption | 12 | 1.4 (non-essential text only) |

Weights: 400, 500, 600.

**Spacing:** 4 px base. Scale: 0, 2, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96, 128. Vertical padding for each section: 64 on mobile, 96–128 on desktop.

**Grid:**
- Columns: 12 (≥ 1024), 8 (768), 4 (< 768).
- Gutters: 24 / 20 / 16.
- Containers: content 1120, wide 1280. Text width 64ch.

**Borders and radius:** 1 px hairlines (neutral-200). Radius: 6 (small), 8 (controls), 12 (panels). No pills except for status badges.

**Elevation:** essentially flat. Separation comes from borders and spacing. Shadows only on overlays: `0 8px 24px rgb(12 13 16 / 0.12)`.

**Iconography:** Lucide at 1.5 px stroke; 16, 20 and 24 px. Only where an icon adds meaning.

**Illustration and photography:**
- No photography at launch.
- Schematic line diagrams in neutral-400 with indigo highlights.

**Product presentation:**
- Labelled "concept schematics" of single objects, such as a product record or a stock-level row, built from neutral blocks without invented numbers.
- Never a full dashboard.

**Navigation:**
- Slim header (64 px), text links, one solid primary button.
- Header stays fixed when scrolling, separated by a hairline.

**Buttons:**
- Primary: solid Indigo-600, white text.
- Secondary: outline neutral-300, ink text.
- Tertiary: text with an arrow.
- One primary button per view.

**Forms:**
- Label above the field.
- 44 px fields with a neutral-400 border.
- Focus: 2 px Indigo-500 ring with a 2 px offset.
- Errors: danger colour, an icon, and text below the field.

**Accessibility:**
- Muted text never lighter than neutral-500 on white.
- Indigo-500 (6.87) or darker for links, always underlined in body text.
- Dark theme pairs checked: text `#ECEDF1` on `#0C0D10` is 16.61; muted `#A3A9B6` is 8.24; Indigo-300 is 7.16.

**Motion:**
- 120–180 ms, ease-out, opacity and transform only.
- No scroll-triggered reveals, no parallax.

**Light and dark:**
- Light by default.
- Full dark theme through semantic tokens, either in Phase 9 or deferred (D43).

**Advantages:**
- Most premium and international feel.
- Smallest JavaScript and asset weight.
- Works without product imagery.
- Its tokens can later carry into the app's design system.

**Limitations:**
- Risk of feeling cold or empty before launch.
- Indigo is common in SaaS, so less distinctive. Mitigation: the logo mark, the schematic illustration language, and possibly a different accent.
- Relies heavily on copy quality.

**What sets it apart:** precision, and the schematic "stock-bar" motif as a recognisable signature.

## Direction B: Commercial Enterprise ("Assurance")

**Rationale.** Credibility comes from approachability and commercial seriousness: warm surfaces, generous readable type, clear conversion paths. The visual language suggests reliability, which matters to owner-operators deciding whether to trust software with their stock.

**Personality:** dependable, welcoming, practical, established.

**Logo and wordmark concept:**
- Title-case **"Briznex"** in a sturdy grotesk.
- The dot of the "i" is a small marigold square, a "unit" of stock.
- Symbol: a "B" made from two stacked rectangles (shelving) with a marigold unit.

**Colour:**

| Role | Values |
|---|---|
| Neutrals: Warm Paper | 0 `#FFFFFF` · paper `#FBF9F4` · 100 `#F3F0E8` · 200 `#E5E0D4` · 300 `#CFC8B8` · 400 `#8C8576` · 500 `#7A7466` · 600 `#5C574C` · 700 `#403C34` · 800 `#2A2722` · 900 `#1A1815` |
| Primary: Harbour Navy | 50 `#EAF0F7` · 100 `#CFDCEB` · 200 `#9FB9D6` · 300 `#6A92BE` · 400 `#3E6DA3` · 500 `#1F4E86` · 600 `#163D6C` · 700 `#0F2F55` · 900 `#0A1B2F` |
| Secondary: Marigold | 100 `#FDF1D2` · 300 `#F8D27A` · 500 `#F2A900` · 700 `#8A5E00` |

**Checked contrast pairs:**
- Text 900 on paper: 16.84
- Muted 600 on paper: 6.83
- Navy-700 on paper: 12.81
- White on Navy-500: 8.43
- White on Navy-700: 13.48
- Marigold-500 on Navy-700: 6.71
- Navy-700 on Marigold-500: 6.71
- Marigold-700 on white: 5.70
- **Marigold-500 on white: 2.01, so decorative only (never used for text or meaningful icons on light backgrounds)**
- Input border 400 on white: 3.66; on paper: 3.48

**Semantic colours:** success `#1B7A43` (5.37), warning `#8F5B00` (5.73), danger `#B42318` (6.57), info Navy-500.

**Typography:**
- **IBM Plex Sans** (OFL) for headings and body; **IBM Plex Mono** for figures and labels. Replaces the provisional Inter (D5).

**Type scale:**

| Style | Mobile → desktop (px) | Line height |
|---|---|---|
| H1 | 32 → 44 | 1.15 |
| H2 | 26 → 32 | — |
| H3 | 20 → 24 | — |
| H4 | 18 → 20 | — |
| Body | **17** | 1.65 (chosen for readability) |
| Small | 15 | — |
| Caption | 13 | — |

**Spacing:** 4 px base; sections 56 on mobile, 80–96 on desktop.

**Grid:** 12 / 8 / 4 columns. Containers: content 1200, wide 1320.

**Radius:** 4 / 6 / 8, squarer and more institutional.

**Elevation:**
- Level 1: `0 1px 2px rgb(26 24 21 / 0.06)`
- Level 2: `0 4px 12px rgb(26 24 21 / 0.08)`
- Level 3 (overlays): `0 12px 32px rgb(26 24 21 / 0.12)`
- Used for form panels and the header when scrolled.

**Iconography:** Lucide at 2 px stroke, inside Navy-50 circles for scannable lists.

**Illustration and photography:**
- **Documentary photography of real trading businesses** (warehouses, shopfronts, owners at work), commissioned with consent and model releases. That is a **cost, which needs approval**.
- Until then: warm line illustrations of goods, shelves and handovers.

**Product presentation:**
- Minimal. The story is told through business outcomes and people.
- Concept vignettes only when needed, labelled.

**Navigation:** 72 px header; navy text links; a marigold-accented primary button on navy sections.

**Buttons:**
- Primary: Navy-700 solid, white text.
- On dark sections: Marigold-500 with Navy-700 text.
- Secondary: navy outline.
- Tertiary: underlined link.

**Forms:**
- Inside an elevated white panel on paper.
- 48 px fields, clear labels, help text in muted colour.
- Focus: 2 px Navy-500 ring with an offset.

**Accessibility:** highest readability; marigold is restricted to decorative use or dark backgrounds; checked dark pairs if dark mode is used:
- Text `#F3F0E8` on `#121A26`: 15.35
- Muted `#B5AE9F`: 7.92
- Links `#8FB3DD`: 8.04
- Marigold: 8.70

**Motion:** 150–200 ms fades and lifts on hover only.

**Light and dark:** light only at launch.

**Advantages:**
- Most approachable for owner-operators.
- Strong signals of conversion and trust.
- Excellent readability.
- Real photography would be the most authentic and locally relevant.

**Limitations:**
- Can drift toward "traditional business software", the look you asked to avoid.
- Photography costs money and depends on logistics.
- Navy-and-gold is a familiar trust palette (banks, insurers), so less distinctive.
- Heavier pages.

**What sets it apart:** warmth and real-world authenticity, with the marigold unit motif.

## Direction C: Modern Product-Led ("Objects")

**Rationale.**
- Briznex is presented as a modern software product, telling the story through the *objects* the business manages (products, stock, locations) and how they connect.
- The black-and-white base is crisp; a teal signal and a small set of "object colours" give each concept a consistent identity across the site and, later, the app.

**Personality:** contemporary, sharp, product-minded, energetic but disciplined.

**Logo and wordmark concept:**
- Lowercase **"briznex"** in a modern grotesk.
- The diagonal of the "z" is slightly extended to suggest goods flowing.
- Symbol: a 2×2 grid of rounded squares, one in teal. The parts form a whole ("modules"), without implying modules that aren't approved.

**Colour:**

| Role | Values |
|---|---|
| Neutrals: Carbon | 0 `#FFFFFF` · 25 `#F7F7F6` · 50 `#EFEFED` · 100 `#E2E2DF` · 200 `#C9C9C4` · 300 `#A1A19B` · 400 `#8A8A84` · 500 `#75756F` · 600 `#575752` · 700 `#3D3D39` · 800 `#262624` · 900 `#141413` |
| Primary: Ink + Signal Teal | Ink `#141413` (primary buttons) · Teal 50 `#E6F5F3` · 100 `#C3E8E3` · 300 `#6FC6BA` · 500 `#12988A` · 600 `#0B7A6F` · 700 `#0A6259` · 800 `#0B4D47` |
| Secondary: object colours (for concept tags only) | Product violet `#6E56CF` (5.39) · Stock teal `#0B7A6F` (5.21) · Location orange `#A85A12` (5.08) · People blue `#2F62D6` (5.47). Each also has a 50-tint background, e.g. violet `#5B45B8` on `#F1EEFB` is 6.15 |

**Checked contrast pairs:**
- Text 900 on white: 18.43
- Muted 600 on white: 7.27
- Teal-600 on white: 5.21
- White on teal-600: 5.21
- Teal-700 on teal-50: 6.45
- Input border 400 on white: 3.47
- **Teal-500 on white is 3.57: large text and graphics only**
- **The brighter orange `#D9822B` (2.93) and blue `#3E7BFA` (3.88) were rejected for text**

**Semantic colours:** success `#187A3E` (5.40), warning `#94560A` (5.84), danger `#BE2F2A` (5.79), info `#2F62D6`.

**Typography:**
- **Geist Sans** and **Geist Mono** (OFL), self-hosted. Mono is used for object labels and figures.
- Replaces the provisional Inter (D5).

**Type scale:**

| Style | Mobile → desktop (px) | Line height / tracking |
|---|---|---|
| H1 | 36 → 52 | 1.05 / −0.03em (the upper limit, to avoid oversized headings) |
| H2 | 28 → 36 | — |
| H3 | 20 → 24 | — |
| Body | 16 | 1.55 |
| Small | 14 | — |
| Mono label | 13 | — |

**Spacing:** 4 px base; sections 64 on mobile, 80–112 on desktop.

**Grid:** 12 / 8 / 4 columns. Containers: content 1200, wide 1280, full-bleed product bands up to 1440.

**Radius:** 8 / 10 / 16; pill only for object tags.

**Elevation:**
- Concept frames use a 1 px border plus layered shadows: `0 1px 0 rgb(20 20 19 / 0.04), 0 12px 32px rgb(20 20 19 / 0.08)`.
- Everything else is flat.

**Iconography:** Lucide at 1.75 px stroke; object icons keep a consistent colour.

**Illustration and photography:**
- No photography.
- **Focused concept vignettes:** single object cards, for example a "product" card with name, unit and category labels. Content is generic, with no invented metrics. Each is labelled "Illustrative concept".
- **No full dashboards.**

**Product presentation:** story told object by object (catalogue → stock → visibility), alternating copy and vignettes. This is the strongest product feel, and the highest risk of looking like a fake UI.

**Navigation:** 60 px header; ink text links; ink primary button; teal for current-page and focus states.

**Buttons:**
- Primary: ink solid, white text.
- Accent CTA in dark bands: teal-600, white text.
- Secondary: neutral outline.
- Tertiary: link plus arrow.

**Forms:** 44 px, 10 px radius; focus is a 2 px teal-600 ring; the object-tag style is reused for business-type chips (still a native radio group, for accessibility).

**Accessibility:**
- Object colours always appear with text labels.
- Teal-500 is not used for text.
- Checked dark pairs: text `#F2F2F0` on `#141413` is 16.45; teal-300 is 9.18; muted `#A1A19B` is 7.10.

**Motion:** the most expressive of the three, though still restrained: 200–300 ms state changes inside vignettes. Static when reduced motion is preferred. No autoplay.

**Light and dark:** light pages with occasional dark bands for product stories; full dark theme possible later.

**Advantages:**
- Most contemporary.
- Product-led.
- The object colour system can continue directly into the app.
- Distinctive teal.

**Limitations:**
- Leans on product storytelling before a product exists, which risks the "artificial mock-up" problem you prohibited.
- Teal is common in inventory and logistics software.
- More components to build, and more motion to keep under control.

**What sets it apart:** the object colour language and the 2×2 modular mark.

## Design token structure (shared by all directions)

Three tiers, implemented as Tailwind v4 `@theme` CSS variables. Light and dark themes override **semantic** tokens only.

**Tier 1, primitive** (raw values):
- `--color-indigo-600`
- `--color-neutral-900`
- `--font-sans`
- `--space-4`
- `--radius-md`
- `--shadow-overlay`
- `--duration-fast`
- `--ease-out`

**Tier 2, semantic** (role, mapped to a primitive):
- `--color-text-primary` / `-secondary` / `-muted` / `-inverse` / `-link`
- `--color-bg-canvas` / `-surface` / `-subtle` / `-inverse`
- `--color-border-subtle` / `-strong` / `-input`
- `--color-action-primary-bg` / `-fg` / `-hover`
- `--color-focus-ring`
- `--color-status-success` / `-warning` / `-danger` / `-info` (each with `-fg` and `-bg`)
- `--text-h1` … `--text-caption` (size, line height and tracking)

**Tier 3, component** (only where needed):
- `--button-primary-bg`
- `--input-border`
- `--header-height`
- `--concept-frame-border`

**Rules:**
- Components reference semantic or component tokens only, never primitives.
- Each direction's palette swaps the primitives and the mapping. No component changes.

## Comparative assessment of the visual directions (5 = strongest)

| Criterion (and why it matters) | A: Premium Minimal | B: Commercial Enterprise | C: Modern Product-Led |
|---|---|---|---|
| Brand attributes (control, clarity, reliability, simplicity, efficiency, growth, credibility) | 5 | 4 | 4 |
| Feels international, premium SaaS; not traditional software | 5 | 3 | 5 |
| Approachable for owner-operators | 3 | 5 | 3 |
| Credible before launch, with no product to show | 4 | 4 | 2 |
| Risk of fake-UI or "AI template" look (5 = lowest) | 5 | 4 | 2 |
| Distinctiveness | 3 | 3 | 4 |
| Accessibility headroom | 5 | 5 | 4 |
| Performance and implementation effort | 5 | 3 (photography) | 3 (vignettes, motion) |
| Cost (5 = no new spend) | 5 | 2 (photo shoot) | 5 |
| Carries into the app's design system later | 4 | 3 | 5 |
| Fit with recommended messaging (control and visibility) | 5 | 4 | 4 |
| **Total (of 55)** | **49** | **40** | **41** |

## Recommended design direction

**Recommendation: Direction A, Premium Minimal**, with three specified adjustments (D41). This is for your decision; it is not final.

1. **Bring in B's readability:**
   - body text at 17 px on large screens
   - plain-language content blocks
   - a clearly framed form panel

   This addresses A's coldness for owner-operators.
2. **Test the accent before committing** (D42):
   - Indigo `#4650B3`/`#3A43A0` against one more distinctive alternative, created in Phase 7 under the same contrast rules.
   - Evaluate both on the wireframe and the high-fidelity design.
   - Indigo is not committed to.
3. **Keep C's object-colour idea for later:**
   - Reserve it as a future extension for when the app's UI exists.
   - Not used on the launch site, to avoid simulated product UI.

**Why A:**
- It is credible before launch without imagery or invented UI.
- It best expresses "clear control", the recommended message.
- It needs no new spending.
- It is the lightest and most accessible to build.
- Its token system can later carry into `app.briznex.com`.

**Light and dark:** light by default at launch; dark theme tokens defined but shipped later (D43).

---

## 8.1 Brand identity specification (provisional; no trademark claim)

| Item | Specification |
|---|---|
| Wordmark | Lowercase "briznex", Inter 680, −0.04em. The i's dot is a rounded bar 0.30 × 0.10 em, centred on the stem, top at 0.02 em. **Production:** outlined SVG paths by a designer (F-01) |
| Symbol "level b" | 32-unit grid, tile radius 8. Stem 3.4, round caps (10.4, 6.6 → 25.4). Bowl: rounded rect 12.6 × 12.3 at (10.4, 13.1), radius 6.15, stroke 3.4. Level line 3.6 × 2.2 stroke at y 19.25 |
| Small symbol (16–24 px) | No level line; stroke 4.6; bowl 13.6 × 13.6; tile radius 7 (F-06: verified legible by rasterising) |
| Horizontal lockup | Symbol height = 1.24 × wordmark size; gap = 0.38 × wordmark size |
| Symbol-only | App icon and favicon; 32/48/180 px standard, 16/24 px small |
| Clear space | 1 x-height (≈ 0.55 × wordmark size) on all sides |
| Minimum size | Lockup 96 px / 24 mm; wordmark 72 px / 18 mm (no level bar below 14 px); symbol 16 px (small variant) |
| Indigo on white | Wordmark #151A2D; Indigo 600 tile and level bar |
| White on Indigo | White wordmark and bar; reversed tile (white tile, Indigo 600 b) |
| Dark background (#151A2D) | White wordmark; Indigo 300 bar; reversed tile. **Indigo 600 tile on dark is not allowed** (2.51:1) |
| Monochrome | Solid black or solid white; level bar dropped |
| Favicon set | favicon.ico (16, 24 from the small variant), icon-32.png, icon-48.png, apple-touch-icon 180 (standard), icon.svg (standard) |
| SVG rules | viewBox 0 0 32 32; fills from currentColor or tokens; no raster or embedded fonts; decorative instances get aria-hidden="true"; the logo link is named "Briznex home" |
| Status | Provisional until a designer refines it and a trademark search is done; nothing is claimed about availability or registration |

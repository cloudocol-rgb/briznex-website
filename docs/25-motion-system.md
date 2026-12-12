---
status: approved (2026-12-10) and implemented (D194)
owner: design and engineering
last_reviewed: 2026-12-10
---

# Motion system (WP-08B)

Motion explains relationships in the product story. It is never decorative, never loops and is never required to understand anything.

## Tokens (`src/styles/tokens.css`)

| Token | Value | Use |
|---|---|---|
| `--motion-instant` | 120 ms | press feedback |
| `--motion-hover` | 180 ms | hover and focus |
| `--motion-component` | 240 ms | FAQ answer, small state changes |
| `--motion-showcase` | 280 ms | product view changes, tab indicator |
| `--motion-reveal` | 520 ms | sections and illustrations |
| `--motion-connector` | 760 ms | workflow connectors |
| `--motion-stagger` | 110 ms | gap between related items |
| `--ease-out` | `cubic-bezier(0.22, 1, 0.36, 1)` | entrances |
| `--ease-in-out` | `cubic-bezier(0.65, 0, 0.35, 1)` | moving indicators |

## Where motion is used

| Area | Behaviour | Mechanism |
|---|---|---|
| Hero deal | Plays once on load and finishes by about 2.4 s: invoice, stage bars, lines and totals, linked records on connectors, matching amounts highlighted | CSS only (`.mk-seq`, `--d` delays); no JavaScript |
| Showcase | Sliding indicator; desktop crossfade; one record trail per tab (three steps) | `Tabs.tsx` (state, indicator position), CSS |
| Workflow | Steps, records and connectors draw once when the section enters view | `Reveal.tsx` (IntersectionObserver), CSS |
| Access matrix | Rows appear; the Owner's Vault row is highlighted once | `Reveal.tsx`, CSS |
| Solutions scenes | Ground, structure, highlighted item, then the leader to its PI reference | CSS on load; `Reveal.tsx` for scenes below the fold |
| Microinteractions | Button press (main and footer only), FAQ answer reveal, arrow nudge | CSS |

## Rules (enforced by `src/styles/motion.test.ts`)

- **Reduced motion:** every animation is inside `@media (prefers-reduced-motion: no-preference)`.
- **No loops:** nothing uses `infinite`.
- **Token ranges:** durations stay within the approved ranges, and the hero sequence ends by about 2.4 s.
- **Visible by default:** content is fully visible with no JavaScript. Only elements still below the fold at load wait for their reveal, so headings, copy, buttons and the navigation never wait.
- **Compositor-only properties:** motion uses `opacity` and `transform` only. Highlights fade a tinted underlay by opacity, with a peak opacity of 0.45, so every text colour stays at or above 4.5:1 even at the peak.
- **Showcase panels:** each panel is `active`, `leaving` (crossfading out) or `idle`. Non-active panels are `inert` and `aria-hidden`, so they are never focusable or announced, even mid-transition. Idle panels use `content-visibility: hidden`, which skips their rendering work.
- **No libraries:** no animation libraries; only CSS, SVG and IntersectionObserver.

## Performance findings (lab only; no real-user data yet)

- **TBT:** the earlier +90 ms reading came from run-to-run variance in a combined load, click and scroll measurement.
  - Split by phase: load-phase TBT is the same as the baseline (n = 12 each: median 199 ms against 215 ms, spread ±100 ms).
  - Tab clicks and scrolling produce no long tasks.
- **Two real costs were found and fixed:**
  1. Highlights animated `background-color`, which repainted every frame. This cost about 196 ms of paint while scrolling the homepage; after switching to an opacity underlay it is 14 ms.
  2. Stacked inactive panels were styled and laid out on load. Idle panels now use `content-visibility: hidden`.
- **Remaining cost:** the hero sequence adds about 200 ms of non-blocking style work, spread across 2.4 s, in headless Chromium without GPU compositing. On GPU-composited devices, opacity and transform animations normally run off the main thread.
- **Lighthouse 12.8.2** (median of 3, simulated throttling, same Chromium):

  | Preset | Performance | LCP | TBT | CLS | Speed Index |
  |---|---|---|---|---|---|
  | Desktop | 100 → 100 | 0.60 → 0.59 s | 9 → 2 ms | 0 → 0 | 0.25 → 0.34 s |
  | Mobile | 94 → 95 | 2.70 → 2.60 s | 171 → 148 ms | 0 → 0 | 0.90 → 1.04 s |

  Accessibility and Best Practices are 100 in both builds. Speed Index rises because the hero paints in sequence. Mobile LCP is about 2.6 s under the simulated slow 4G profile in both builds, so it is not a regression. SEO is 66 because staging is `noindex`.
- **Weight:** the homepage adds +0.5 KB of JavaScript and +1.2 KB of CSS (gzipped).

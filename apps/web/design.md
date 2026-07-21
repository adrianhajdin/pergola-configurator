# Design system: Pergola configurator (scope feature 4)

Direction: **modern architectural / premium**. Clean, airy, generous whitespace,
large photography, a muted neutral palette with one warm accent, an elegant serif
display paired with a humanist sans for text. It should read as a high-end
outdoor-living brand, calm and confident, never busy.

## Color

Tokens are CSS variables (see `app/globals.css`), consumed by Tailwind.

| Token | Value | Use |
|---|---|---|
| `--sand-50` | `#FAF8F4` | page background |
| `--sand-100` | `#F2EFE8` | raised surface, cards |
| `--sand-200` | `#E5E0D6` | hairline borders, tracks |
| `--stone-500` | `#8A8578` | muted text, captions |
| `--stone-700` | `#4A4640` | secondary text |
| `--ink-900` | `#23211D` | primary text, headings |
| `--clay-500` | `#B4703F` | the one accent: CTAs, focus, active |
| `--clay-600` | `#9A5C30` | accent hover |
| `--white` | `#FFFFFF` | 3D stage, inputs |

Rule: one accent only. Everything else is neutral. Accent is reserved for the
primary action, the active option, and the live price.

## Type

- Display / headings: a serif (`--font-serif`, "Fraunces" via `next/font`,
  fallback Georgia). Used large, tight leading, for hero and section titles.
- Body / UI: a humanist sans (`--font-sans`, "Inter", fallback system-ui).
- Scale (rem): 0.8125 caption, 0.9375 small, 1 base, 1.25 lead, 1.75 h3,
  2.5 h2, clamp(2.75, 6vw, 4.5) hero. Line-height 1.15 headings, 1.6 body.

## Spacing & layout

- 4px base grid; use Tailwind's default spacing scale.
- Content max width 1200px; generous section padding (96–128px vertical on
  desktop). The configurator is a two-column split on desktop (3D stage left,
  controls right), stacking to one column under 1024px.
- Radius: 2px inputs, 12px cards, 999px pills. Shadows are soft and low.

## Components (base, accessible)

All live in `components/ui/`. Every interactive element has a visible focus ring
(`--clay-500`, 2px offset), keyboard operation, and a 44px minimum touch target.

- `Button` — primary (clay), secondary (outline), ghost. Loading + disabled.
- `Field` — label + input/textarea + error text, wired for `aria-describedby`.
- `Slider` — labelled range with a live value readout (dimensions).
- `OptionGroup` — accessible radio group as cards (louver, mounting).
- `SwatchGroup` — radio group of color swatches with `aria-label` per swatch.
- `Toggle` — checkbox pill for add-ons.
- `PriceTag` — the live total, `aria-live="polite"` so screen readers hear it update.

## Motion

Subtle. 150–250ms ease-out on hover/selection. Respect
`prefers-reduced-motion`: no non-essential animation, no auto-orbit on the 3D
stage when reduced motion is requested.

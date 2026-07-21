# 0003. Design system & UI foundation

**Date**: 2026-07-21
**Status**: Accepted

## Summary

The visual language and base components for the whole site. Direction chosen with
the engineer: **modern architectural / premium** — clean, airy, generous
whitespace, a muted neutral palette with one warm accent, serif display + sans
body. Reads as a high-end outdoor-living brand.

## Decision

The full token set and component inventory live in
[`apps/web/design.md`](../../../apps/web/design.md) and are implemented as CSS
variables in `apps/web/app/globals.css`, surfaced to Tailwind via
`apps/web/tailwind.config.ts`.

- **Color**: sand (backgrounds), stone (muted text), ink (primary text), one
  accent `--clay-500` reserved for the primary action, the active option, and
  the live price. One accent only.
- **Type**: serif display (`--font-serif`, Fraunces when network fonts are
  wired, Georgia fallback) + humanist sans body (`--font-sans`, Inter/system).
- **Layout**: 4px grid, 1200px content width, generous section padding; the
  configurator is a two-column split (3D stage / controls) collapsing to one
  column under 1024px.
- **Base components** (`apps/web/components/ui/`): `Button`, `Field` /
  `TextAreaField`, `Slider`, `OptionGroup`, `SwatchGroup`, `Toggle`,
  `PricePanel`. Every interactive element has a visible focus ring, is keyboard
  operable, meets a 44px touch target, and the live price uses `aria-live`.
- **Motion**: subtle 150–250ms ease-out; honours `prefers-reduced-motion`
  (no non-essential animation, no auto-orbit on the 3D stage).

## Consequences

- The configurator, marketing pages and (later) admin share one palette and one
  component set, so they feel cohesive without re-deciding per screen.
- Fonts currently use a safe stack so the build has no network dependency;
  swapping in Fraunces + Inter via `next/font` is a drop-in when desired.

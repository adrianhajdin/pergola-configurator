# 0005. Pricing engine

**Date**: 2026-07-21
**Status**: Accepted
**Workflow tier**: Full (correctness-sensitive)

## Summary

Compute a running price from the current configuration using the catalog's
pricing rules. Correctness matters: the number drives customer decisions and the
stored lead value.

## Decision

One pure function, `computePrice(config, catalog): PriceBreakdown`, in
`packages/shared/src/pricing.ts`. Both tiers call the same function — the website
for the instant live price, the API for the authoritative stored total.

**Pricing model (per catalog option `priceType`):**
- `base` / `per_sqm`: `round(priceCents × roofAreaSqm)`. Roof area =
  width(m) × depth(m). One rounding, at the line.
- `flat`: `priceCents`, added once.
- `per_unit`: `priceCents × ceil(drivingDimensionMm / unitDivisorMm)` (width is
  the driving dimension), e.g. one LED/screen unit per 1000 mm of width.

**Assembly order** (stable breakdown): base structure → louver → finish →
mounting (the `mounting-<enum>` code) → add-ons in catalog order. Subtotal =
sum of lines; total = subtotal (no tax/discount layer yet).

**Robustness (Done-when: handles missing/invalid gracefully):** a selection
whose code is missing or whose option is disabled is skipped, never fatal, so a
half-built or stale configuration still yields a valid partial price.

**Money**: integer cents throughout; formatted for display only, at the edge,
via `formatMoney`.

## Rationale

- A single pure function is the only way to guarantee the price the customer sees
  equals the price the server stores — no drift between a client estimate and a
  server recompute.
- Living in `packages/shared` means it is unit-tested in isolation
  (`pricing.test.ts`) and reused, not reimplemented, on each tier.
- Client-side computation removes the per-slider network hop the stack spec
  flagged as a latency risk, while the API still recomputes authoritatively so
  the client number is never trusted for the stored value.

## Consequences

- Verified: `packages/shared/src/pricing.test.ts` checks a known configuration
  against hand-computed totals, the missing/disabled-selection path, and
  determinism. `apps/api/src/quotes/quotes.service.test.ts` proves the API
  ignores a tampered client snapshot and stores the recomputed total.
- Tax, discounts, promotions and currency selection are future layers on top of
  `totalCents`; the breakdown shape already supports extra lines.

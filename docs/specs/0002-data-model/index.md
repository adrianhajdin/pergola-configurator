# 0002. Data model

**Date**: 2026-07-21
**Status**: Accepted

## Summary

The core entities the whole product rests on: the option catalog and the quote
requests (leads). Designed so the configurator, live pricing, admin management
(Slice 5) and lead capture all work without a breaking migration.

## Decision

Two tables in Postgres, owned by the API through Prisma (see
`apps/api/prisma/schema.prisma`).

**`CatalogOption`** — one row per selectable (or parametric) catalog item.
- `code` (unique) is the stable machine key a saved config references.
- `category` and `priceType` are **strings**, not Postgres enums, validated at
  the API boundary by the shared Zod enums. This lets an admin add options and
  categories in Slice 5 without a schema migration.
- `priceCents` (integer), `priceType` (`base|per_sqm|flat|per_unit`) and
  optional `unitDivisorMm` fully describe how the option contributes to price.
- `swatchHex`, `imageUrl`, `metadata` (Json) carry presentation/viewer hints.
- `enabled` + `sortOrder` control what the configurator shows and in what order.

**`Quote`** — one row per lead. Self-contained by design:
- Contact columns (`fullName`, `email`, `phone`, `postalCode`, `message`).
- `config` (Json) and `priceSnapshot` (Json) store the exact configuration and
  the price the customer saw, so a lead stays accurate even after the catalog or
  pricing rules change later.
- `totalCents` + `currency` are denormalized from the snapshot for fast admin
  listing/sorting/reporting.
- `reference` (unique, e.g. `PGL-8F3A2`) is the short human handle.
- `status` (`new|contacted|won|lost`) supports the admin lead workflow.

## Rationale

- Money is integer cents everywhere to avoid float drift (pricing is
  correctness-sensitive, scope feature 6).
- Storing category/priceType as strings (not enums) trades a little DB-level
  rigidity for admin extensibility without migrations — the shared Zod schema is
  the real guardrail.
- Json config/snapshot keeps a lead a faithful historical record; the relational
  columns we sort/filter on in admin are pulled out as real columns.

## Consequences

- Admin CRUD in Slice 5 is straightforward Prisma writes; the live configurator
  reflects changes on next catalog load.
- Better Auth tables (admin users/sessions) are **not** in this schema yet; they
  are added with their own migration in Slice 5, and do not affect these tables.
- Indexes: `CatalogOption(category, enabled, sortOrder)` for the catalog query;
  `Quote(status, createdAt)` and `Quote(email)` for admin listing/lookup.

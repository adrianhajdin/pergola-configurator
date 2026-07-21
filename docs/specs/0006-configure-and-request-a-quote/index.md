# 0006. Configure & request a quote

**Date**: 2026-07-21
**Status**: Accepted

## Summary

The walking skeleton: the thinnest real thread through the whole loop. A visitor
sets dimensions, watches the 3D viewer and price update live, then submits a
quote request that stores the lead. Leans on the viewer (0004) and pricing
(0005) specs.

## Decision

**Web flow** (`apps/web/components/configurator/`):
- `Configurator` loads the catalog once via TanStack Query, holds config in the
  Zustand store, computes the live price with the shared engine, and resolves the
  frame colour from the catalog.
- `Controls` renders dimension sliders and option pickers, writing to the store.
- `PergolaViewer` and `PricePanel` read config/price and update live.
- `QuoteForm` validates contact details against the shared `ContactSchema`, then
  POSTs `{ contact, config, priceSnapshot }` to the API and shows the returned
  reference on success. Loading/error/empty states are handled.

**API flow** (`apps/api/src/quotes/`):
- `POST /quotes` validates the body against the shared `QuoteRequestSchema`
  (`ZodValidationPipe`), **recomputes the price server-side** against the current
  catalog (authoritative — the client snapshot is stored as a record but never
  trusted for the total), generates a `PGL-XXXXX` reference, and persists a
  `Quote` row.
- `GET /quotes` lists stored leads (reserved for admin/Slice 5; used now to prove
  the lead is retrievable end-to-end).

## Data flow / auth (settles the stack-spec cross-check gaps)

- Public config/price/quote calls go **browser → API** directly; no cookie, no
  credentials. CORS on the API allows the configured web origin(s) plus a
  `*.vercel.app` pattern for previews; `credentials: false` (bearer tokens for
  admin arrive in Slice 5).

## Consequences

- Acceptance ("set dimensions, see 3D and price react live, submit a valid quote
  that is stored and retrievable") is met in code and covered by unit tests for
  the server-side compute-and-store path.
- Full runtime verification of the live DB write requires a `DATABASE_URL`
  (Neon or local Postgres); the build, typecheck, unit tests and the web server
  (home + configurator render) are all verified without one.

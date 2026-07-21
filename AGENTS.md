# AGENTS.md — Lumen Pergola configurator

Project conventions for anyone (human or agent) working in this repo. Captured
from the real scaffolded project (scope feature 2). Keep it current via `/sync`.

## Stack (see spec 0001)

- **Monorepo**: Turborepo + pnpm workspaces. Two deployables + shared packages.
- **Web** (`apps/web`): Next.js 15 App Router, React 19, TypeScript strict,
  Tailwind CSS, Zustand (config state), TanStack Query (server state),
  react-three-fiber + drei (3D).
- **API** (`apps/api`): NestJS 11, Prisma 6 over Postgres (Neon), TypeScript.
- **Shared** (`packages/shared`): Zod schemas + the pure pricing engine. The one
  source of truth for the config, catalog, price and quote shapes.

## Rules that matter here

- **One contract, two tiers.** Any shape crossing the web↔API boundary lives in
  `packages/shared` as a Zod schema. Never redefine a config/price/quote type in
  an app; import it. The API validates every request body against these schemas
  (`ZodValidationPipe`); the web infers its types and validates forms from them.
- **Money is integer cents.** Never store or compute money as a float. Format
  for display only, at the edge, via `formatMoney`.
- **Pricing is one pure function.** `computePrice(config, catalog)` in
  `packages/shared` is the single pricing implementation. The web calls it for
  the live price (no per-change network hop); the API calls the same function to
  compute the authoritative stored total. Never fork pricing logic into a tier.
- **The client price is never trusted.** The API recomputes the price server-side
  when storing a lead; the client `priceSnapshot` is a record only.
- **Only the API touches the database.** Prisma schema and client live in
  `apps/api`. The web reaches data through the API over HTTP.
- **Catalog-driven, no hardcoded options.** Options, finishes and prices come
  from the catalog (seedable, admin-editable in Slice 5). `category`/`priceType`
  are strings in the DB (validated by the shared Zod enums) so the catalog can
  grow without a migration.

## Design system (see apps/web/design.md, scope feature 4)

Direction: modern architectural / premium. One accent (`--clay-500`), neutral
sand/stone/ink palette, serif display + sans body. Base components in
`apps/web/components/ui/` are accessible: visible focus ring, keyboard operable,
44px min touch target, `aria-live` on the price. Respect `prefers-reduced-motion`.

## Commands

```bash
pnpm dev            # shared watch + api :4000 + web :3000
pnpm build          # turbo build all
pnpm typecheck      # tsc --noEmit all
pnpm test           # vitest all
pnpm db:push        # apply Prisma schema to the DB (apps/api)
pnpm db:seed        # seed the catalog
```

## Conventions

- TypeScript strict everywhere; `noUncheckedIndexedAccess` on in shared/web.
- Web path alias `@/*` → `apps/web/*`. Shared imported as `@pergola/shared`.
- The shared package is ESM and compiles to `dist/`; the CommonJS API consumes
  it via Node's `require(esm)` interop (Node 22+). Run `pnpm --filter
  @pergola/shared build` (or `pnpm dev`, which watches it) before the API build.
- Client components that use the store/3D/forms are marked `"use client"`.

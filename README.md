# Lumen Pergola — bioclimatic pergola configurator

A public website where homeowners configure a bioclimatic (louvered-roof)
pergola in real-time 3D, watch the price update live as they choose options, and
submit a quote request. Built as a Turborepo monorepo: a Next.js website and a
standalone NestJS API sharing one package of Zod schemas (see
[spec 0001](docs/specs/0001-stack-and-architecture/index.md)).

## Live

- **Web**: https://pergola-web.vercel.app
- **API**: https://pergola-api.vercel.app/api (`/health`, `/catalog`, `/price`, `/quotes`)
- **Repo**: https://github.com/adrianhajdin/pergola-configurator

Both are deployed on Vercel and backed by Neon Postgres.

## Layout

```
apps/web        Next.js 15 website — marketing pages + 3D configurator
apps/api        NestJS API — catalog, pricing engine, leads, Prisma/Postgres
packages/shared Zod schemas + the pure pricing engine, imported by both tiers
packages/config Shared TypeScript base config
```

## Prerequisites

- Node 22+ (tested on Node 24), pnpm 10+
- A Postgres database. Either:
  - **Real Neon** (the chosen infra): create a project at neon.tech and copy the
    connection string, or
  - **Local Postgres**: `cd apps/api && docker compose up -d` (needs Docker).

## Setup

```bash
pnpm install

# 1. Configure the API database
cp apps/api/.env.example apps/api/.env
# edit apps/api/.env: set DATABASE_URL and DIRECT_URL (Neon or local)

# 2. Create the schema and seed the catalog
pnpm db:push        # or: pnpm db:migrate  (creates a migration)
pnpm db:seed        # loads the starter catalog (13 options)

# 3. Configure the website
cp apps/web/.env.example apps/web/.env.local   # defaults point at localhost:4000
```

## Run

```bash
pnpm dev            # runs shared (watch), api (:4000) and web (:3000) together
```

Then open http://localhost:3000 and click **Design yours**.

- API base: `http://localhost:4000/api` (`/health`, `/catalog`, `/price`, `/quotes`)
- Web: `http://localhost:3000` (`/`, `/configure`)

## Checks

```bash
pnpm build          # build every workspace
pnpm typecheck      # tsc across the workspace
pnpm test           # vitest (pricing engine + quote service)
```

## Deployment (Vercel)

Two Vercel projects, both deployed **from the repo root** so the pnpm workspace
resolves (the CLI can't set a per-app Root Directory non-interactively). Configs
are passed explicitly with `--local-config`:

```bash
# API — NestJS as a serverless function (api/index.js re-exports the compiled
# apps/api/dist/serverless.js). Needs DATABASE_URL + DIRECT_URL env vars set on
# the Vercel project.
vercel deploy --prod --local-config vercel.api.json

# Web — Next.js static export (output: "export") -> apps/web/out. Needs
# NEXT_PUBLIC_API_URL set to the API URL. A .vercelignore (git-ignored) that
# excludes apps/api/ + api/ must be present for this deploy only.
vercel deploy --prod --local-config vercel.web.json
```

`@pergola/shared` is compiled to **CommonJS** so the API can `require()` it on
Vercel's serverless runtime (which does not support `require(ESM)`). For proper
Git-based CI/CD, connect the repo to each project and set its Root Directory
(`apps/web`, `apps/api`) in the Vercel dashboard.

## What's built

Foundations + Slice 1 (core loop) + Slices 2–3. A visitor can set dimensions,
choose louver style/orientation, frame finish and mounting, toggle add-ons
(LED, heater, screens, glass), watch the 3D model and price react live, and
submit a quote that is stored server-side (price recomputed authoritatively).
See [docs/scope/scope.md](docs/scope/scope.md) for the full plan and status.

# 0001. Stack and architecture for the pergola configurator

**Date**: 2026-07-20
**Status**: Proposed

## Summary

This picks the foundational stack for the bioclimatic pergola configurator, a public website where homeowners build a pergola in live 3D, watch a price update as they choose, and submit a quote. The shape is two tiers in one monorepo: a Next.js website (for fast marketing pages and the 3D configurator) talking to a separate NestJS API (which owns the catalog, the pricing rules, and the leads) backed by a Neon Postgres database. Frontend runs on Vercel, the API on Railway, images on AWS S3, and admin login uses Better Auth. Everything is TypeScript, and a shared package of Zod schemas keeps the two tiers agreeing on the config shape and the price. This is a decision record, so it lists the stack and why; the actual scaffold is built by feature 1 with `/develop`.

## Decision

**Chosen option**: Option 2: Two tier (Next.js web + standalone NestJS API) in a Turborepo monorepo.

Build the product as a pnpm/Turborepo monorepo with a Next.js 16 (App Router) website and a separate NestJS API service, sharing one package of Zod schemas. The API owns all data through Prisma against a Neon Postgres database, the website renders marketing pages server side and drives the 3D configurator client side, and the two are deployed independently (web on Vercel, API on Railway).

**Implementation skills**: `nextjs` (`pproenca/dot-skills`, `.agents/skills/nextjs/`) · `nextjs-app-router-patterns` (`wshobson/agents`, `.agents/skills/nextjs-app-router-patterns/`) · `next-dev-loop` (`vercel/next.js`, `.agents/skills/next-dev-loop/`) · `nestjs-best-practices` (`kadajett/agent-nestjs-skills`, `.agents/skills/nestjs-best-practices/`) · `prisma-postgres-setup` (`prisma/skills`, `.agents/skills/prisma-postgres-setup/`) · `prisma-client-api` (`prisma/skills`, `.agents/skills/prisma-client-api/`) · `neon-postgres` (`neondatabase/agent-skills`, `.agents/skills/neon-postgres/`) · `better-auth-best-practices` (`better-auth/skills`, `.agents/skills/better-auth-best-practices/`) · `better-auth-scaffold` (`better-auth/skills`, `.agents/skills/better-auth-scaffold/`) · `threejs-fundamentals` (`cloudai-x/threejs-skills`, `.agents/skills/threejs-fundamentals/`) · `tanstack-query` (`tanstack-skills/tanstack-skills`, `.agents/skills/tanstack-query/`) · `zustand` (`pproenca/dot-skills`, `.agents/skills/zustand/`) · `zod` (`pproenca/dot-skills`, `.agents/skills/zod/`) · `turborepo` (`vercel/turborepo`, `.agents/skills/turborepo/`) · `tailwind-design-system` (`wshobson/agents`, `.agents/skills/tailwind-design-system/`) · `aws-sdk-js-v3-usage` (`aws/agent-toolkit-for-aws`, `.agents/skills/aws-sdk-js-v3-usage/`) · `playwright` (`pproenca/dot-skills`, `.agents/skills/playwright/`) · `vitest` (`pproenca/dot-skills`, `.agents/skills/vitest/`)

## Rationale

Reasoning, the options weighed, and the current tool landscape check: see [rationale.md](rationale.md).

## Proposed stack

| Layer | Choice | Reason |
|---|---|---|
| Language | TypeScript (strict), Node 22 LTS | One language across both tiers and the shared package; strict mode catches shape errors in the pricing and config code before runtime. |
| Monorepo + package manager | Turborepo + pnpm | Two deployables share types with no version drift; Turborepo caches builds, pnpm is fast and disk cheap for workspaces. |
| Website framework | Next.js 16, App Router | Server rendering for SEO marketing pages, client components for the r3f configurator, image optimization built in; the best supported React meta framework. |
| 3D rendering | react-three-fiber + drei (three.js) | React renderer for three.js, so the configuration state drives the model declaratively; drei gives camera controls and loaders. Viewer internals are spec'd separately (scope feature 5). |
| Styling | Tailwind CSS | Utility CSS for consistent marketing, admin, and configurator UI; the real design system (tokens, components) is decided in scope feature 4 and layered on top. |
| Client state | Zustand | Small global store the r3f viewer and the price calls both read, without context re-render churn on every slider change. |
| Server state / data fetching | TanStack Query | Client caching, loading and error states, and refetch for the configurator's frequent price lookups and admin CRUD, over a typed fetch wrapper. |
| API framework | NestJS | Structured (modules, dependency injection) service for the pricing engine, catalog, and leads; the structure pays off as the admin surface grows. |
| Data access / ORM | Prisma | Typed schema and migrations over Postgres; CRUD through the client, hand written SQL for any heavy pricing or reporting query. |
| Primary database | Neon (serverless Postgres) | Relational fits the catalog, pricing rules, configs, and leads with real joins and constraints; built in pooling suits serverless callers, branching gives per preview databases. |
| Admin auth | Better Auth | Self hosted sessions and users in our own Postgres via a Prisma adapter, no external identity vendor; only the internal admin needs login this pass. |
| Shared contract | Zod schemas (`packages/shared`) | One source of truth for the config, catalog, and price shapes; NestJS validates requests with them and the website infers types and validates forms from the same schemas. |
| Object storage | AWS S3 | Catalog and option images, marketing imagery, and admin uploads; served through the CDN, never stored in the database. |
| Website hosting | Vercel | Zero config Next.js hosting (SSR, static, image optimization, preview deploys); fastest path to a running end to end thread. |
| API hosting | Railway | Persistent Node service (no cold starts, real connections) for the NestJS API; simple Git deploys, room to add realtime later for smart control. |
| Observability | Sentry (both tiers) + platform logs | Error tracking and traces from day one on web and API; Vercel and Railway supply the request logs. |
| Testing | Vitest (unit) + Playwright (end to end) | Fast unit runner shared by both tiers and a real browser driver for the configurator; final tooling is confirmed in scope feature 2 and by `/test`. |
| CI/CD | GitHub Actions | Lint, typecheck, test, and build the whole workspace on push; wired up with the tooling in scope feature 2. |

**Monorepo layout**:
- `apps/web`: the Next.js 16 website (marketing pages, the 3D configurator, the admin UI).
- `apps/api`: the NestJS API (catalog, pricing engine, leads, admin auth). Prisma schema and client live here, since only the API reaches the database.
- `packages/shared`: the Zod schemas and inferred types both tiers import (config shape, catalog types, price response, quote request payload).
- `packages/config` (optional): shared TypeScript, ESLint, and Tailwind base config; final tooling shape is confirmed by scope feature 2.

**Configuration required** (real values set during the scaffold, feature 1, and later slices):
- `DATABASE_URL`: Neon Postgres connection string (pooled), used by the API.
- `DIRECT_URL`: Neon direct connection for Prisma migrations.
- `BETTER_AUTH_SECRET`: signing secret for admin sessions.
- `BETTER_AUTH_URL`: the API's public base URL for auth callbacks.
- `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_REGION`, `S3_BUCKET`: object storage access (added when the first upload or image slice lands).
- `NEXT_PUBLIC_API_URL`: the website's base URL for the API.
- `SENTRY_DSN` (web and API): error reporting.

## Consequences

**Positive**:
- One language and one shared contract package mean the price the API computes and the shape the UI expects cannot drift silently; a bad payload fails at the boundary, not deep in a screen.
- The split keeps the API a clean, reusable surface (useful later for the deferred mobile or AR previews) and gives the correctness sensitive pricing engine its own structured home.
- Relational Postgres matches the catalog and pricing rules directly, so the admin CRUD and reporting in slice 5 are natural queries, not workarounds.
- The Tracer Bullet thread is reachable early: a thin slice can run dimensions to 3D to price to a stored lead across all layers before anything thickens.

**Negative / tradeoffs**:
- Two deployables, not one. There are two hosts (Vercel and Railway), two sets of environment variables, and CORS and auth plumbing between the tiers, which a single full stack Next.js app would not need. This is real operational overhead for a small team (see the premise note in [rationale.md](rationale.md)).
- Every request from the browser to the API is a network hop, so the website's server components or client calls must handle the API being slow or down, and the price call adds latency the UI has to mask.
- NestJS carries more boilerplate (modules, providers, decorators) than a minimal API, which is weight to carry until the admin and pricing surfaces grow into it.
- More moving parts to learn and operate at once: Turborepo, Prisma migrations, Better Auth, S3, and two deploy pipelines, before the first feature ships.

**Neutral**:
- The stack decides the technologies only. The data model (feature 3), the design system (feature 4), and the 3D viewer internals (feature 5) each get their own spec and refine their layer.
- Better Auth is set up for admin only now, but it supports adding public user accounts later (a deferred scope item) without swapping the auth layer.
- No message queue, cache, or search engine yet; add them only when a measured need appears (Postgres full text search and a database backed job first).

## Follow-up

- [ ] Root `AGENTS.md` does not exist yet. Scope feature 2 (`/audit`) should capture this stack and its conventions there, including the installed community skills, so every later slice reads them. These conventions are project wide (framework, ORM, styling, monorepo) and belong at root level.
- [ ] Record and connect the MCP servers the engineer selected: a Neon / Postgres MCP (live schema and data during builds and debugging), an AWS MCP (S3 and config), and a Playwright / browser MCP (drives the real configurator for `/check verify`). Connecting an MCP server is a config step in the engineer's connector settings; it could not be done from this session.
- [ ] Set up Sentry projects for the web and API tiers during or right after the scaffold, so error tracking is live from the first slice.
- [ ] Decide the Nest request validation adapter for the shared Zod schemas (for example a Zod validation pipe) during the API scaffold, so the contract is enforced at the boundary.
- [ ] Confirm the object storage details (bucket, region, CDN in front of S3, `next/image` remote patterns) when the first image or upload slice lands; not needed for the earliest Tracer Bullet thread.

**Cross check gaps to settle at scaffold time** (surfaced by an independent review, left open by the engineer's choice; each is a load bearing decision the scaffold must make, with a suggested resolution):
- [ ] **Web to API call path and auth propagation.** Decide how the website reaches the API and how the admin session is checked across the two origins. Suggested: public config, price, and quote calls go from the browser straight to the API (public data, no cookie); admin pages validate the Better Auth session server side in Next.js and admin API calls carry a bearer token, avoiding brittle cross site cookies between Vercel and Railway.
- [ ] **CORS between Vercel and Railway.** Configure the NestJS CORS allowlist before the first cross tier request works. Suggested: an explicit origin allowlist (the production web domain plus a pattern for Vercel preview URLs), credentials off if bearer tokens are used.
- [ ] **Preview environment pairing.** Decide what a Vercel preview deploy talks to, so previews never hit production. Suggested: one shared staging Railway API plus a Neon branch, with `NEXT_PUBLIC_API_URL` injected per branch.
- [ ] **Prisma and Neon connection pooling** (easy to get backwards). The persistent Railway API is not serverless, so the usual pooled endpoint advice is reversed. Suggested: the API uses the direct connection with Prisma's own pool sized to the instance count; reserve the pooled / PgBouncer endpoint for migrations and any future serverless caller.
- [ ] **`packages/shared` scope.** Decide whether the shared package is schema only or also carries the API client. Suggested: keep `packages/shared` schema only (framework agnostic) and add a thin `packages/api-client` wrapper (base URL, error envelope, Zod parse) so slices do not reinvent request plumbing.
- [ ] **Deploy order skew.** The shared Zod package stops build time type drift, not deploy time drift: the two tiers deploy independently, so a schema change can be live on one tier before the other. Add deploy order discipline or schema versioning; note this alongside the shared contract claim.
- [ ] **Better Auth cross origin integration risk.** Better Auth's common path is same origin inside a single Next.js app; hosting it in a separate NestJS API is less trodden and concentrates the cross origin session work at scaffold time. Budget extra integration time and lean on the `better-auth-best-practices` skill.

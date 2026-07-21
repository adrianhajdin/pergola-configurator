# 0001. Stack and architecture: decision record

Reasoning, options, and the tool landscape check behind [index.md](index.md). `/develop` does not read this file; it is here for humans and for `/architect` on a later update.

## Context

> ⚠️ Premise note: the engineer chose to split the frontend and backend into two separately deployed services (a Next.js website and a standalone NestJS API) rather than build one full stack Next.js app. For a solo or small team on a Tracer Bullet timeline, a single Next.js app (server actions and route handlers for the backend) is simpler to build and operate: one deploy, one set of environment variables, no CORS or cross tier auth plumbing. The split is defensible here (a clean API reusable by the deferred mobile and AR clients, and a structured home for the correctness sensitive pricing engine), and the API on a persistent host avoids the serverless database connection problems that would otherwise push back toward a BaaS. The cost the team is accepting is real and ongoing operational overhead: two hosts, two pipelines, and the network boundary between the tiers. This is a conscious tradeoff, recorded so it stays visible.

The product is a public B2C website. A homeowner sets pergola dimensions and options, sees an interactive 3D model and a running price update live, and submits a quote request that becomes a sales lead. Alongside the configurator sit marketing pages that must rank in search, and later an internal admin panel to manage the catalog, the pricing rules, and the incoming leads.

This is the foundation feature: it is the one place tools and frameworks are chosen, and every later slice builds on the structure it sets. The build approach is Tracer Bullet, so the stack must let one thin thread run end to end (dimensions to 3D to price to a stored lead) through every layer before any layer is thickened.

The forces at play:
- Three quite different workloads share one product: SEO critical marketing pages (server rendered), a heavy interactive client side 3D app, and a small data heavy admin. One stack has to serve all three.
- The price is correctness sensitive. It drives customer decisions and the value of each lead, so the pricing logic wants a clear server side home and typed data.
- The domain is relational: a catalog of categories, options, materials and finishes, pricing rules, saved configurations, and quote requests, with real relationships between them.
- The team is small, so operational simplicity and proven tools matter more than maximum flexibility.
- Nothing exists yet (greenfield, no code, no `AGENTS.md`), so there are no prior constraints to honor, only the ones this decision creates.

## Options considered

### Option 1: Single full stack Next.js app on a BaaS

One Next.js app (marketing, configurator, admin) using server actions and route handlers for the backend, on a backend as a service (for example Supabase) that bundles Postgres, auth, and storage.

**Pros**:
- Fewest moving parts: one codebase, one deploy, auth and storage included.
- Fastest to a running thread; least operational overhead for a small team.

**Cons**:
- Ties the product to a BaaS platform the engineer preferred not to adopt.
- The backend logic (pricing, admin) lives inside the frontend app, so it is less cleanly reusable by the deferred mobile and AR clients.
- Serverless database access needs the BaaS pooler; long lived connections and background work are constrained.

### Option 2: Two tier (Next.js web + standalone NestJS API) in a Turborepo monorepo (chosen)

A monorepo with a Next.js website and a separate NestJS API sharing a Zod contract package. The API owns all data through Prisma against Neon Postgres, self hosts auth with Better Auth, and runs on a persistent host (Railway); the website runs on Vercel.

**Pros**:
- Clean separation: the pricing engine and catalog live in a structured API that other clients can reuse later.
- The team owns the whole stack (no BaaS lock in), with Postgres, auth, and storage each a deliberate choice.
- The persistent API host avoids serverless database connection limits and leaves room for realtime later (smart control).
- The shared Zod package removes drift between the computed price and what the UI expects.

**Cons**:
- Two deployables: two hosts, two pipelines, CORS and cross tier auth, and a network hop on every data call. Real overhead for a small team.
- More to learn and operate up front (NestJS, Prisma, Better Auth, S3, Turborepo) before the first feature ships.

### Option 3: Astro (or SvelteKit) frontend + separate API

An islands or non React frontend optimized for the marketing pages, plus a separate API much like Option 2.

**Pros**:
- Excellent marketing page performance and SEO out of the box.
- Clear frontend and backend separation.

**Cons**:
- The configurator is a persistent, stateful React app, not a set of static islands; Astro fights the core loop, and SvelteKit leaves the strong React 3D ecosystem (react-three-fiber) behind.
- Splits the team's component ecosystem across two paradigms for marketing versus the app.

## Rationale

Option 2 was chosen because the two hardest forces point the same way. The domain is relational, which makes Postgres the right primary store (basis: a relational database is the default for relational data), and the price is correctness sensitive, which rewards a typed, server side home for the pricing rules rather than logic scattered through a frontend. NestJS gives that logic a structured place that the growing admin surface in slice 5 grows into, and Prisma keeps the catalog and pricing data typed with real migrations. Next.js with the App Router covers the other two workloads at once: server rendering for the SEO marketing pages and client components for the react-three-fiber configurator, which is the standard React way to drive a three.js scene from application state (basis: react-three-fiber is the React renderer for three.js). Neon supplies Postgres with serverless friendly pooling and per preview branches, and putting the API on a persistent host (Railway) sidesteps the serverless database connection limits that a Vercel only backend would hit (basis: serverless has no persistent database connections without a proxy). The shared Zod package is the linchpin: it makes the boundary between the two tiers typed and runtime validated, so a bad payload fails at the edge rather than deep in a screen.

The engineer preferred the two tier split over the simpler single Next.js app (Option 1). That preference is honored, and the tradeoff is stated plainly in the premise note above: the team accepts ongoing operational overhead (two deploys, two environments, a network boundary) in exchange for a reusable API and a clean home for the pricing engine. Better Auth was chosen over a hosted vendor (Clerk) for the same self own reason, and it keeps sessions in the project's own Postgres while still supporting public user accounts later without an auth swap. Prisma was taken over Drizzle on the engineer's call; both fit, Prisma trades a slightly heavier runtime for a more ergonomic schema and migration story, which is fine on the persistent API host where cold start weight is not a concern.

Boring, proven pieces were preferred throughout (Postgres, S3, GitHub Actions, Vitest, Playwright), and nothing speculative was added: no queue, cache, or search engine until a measured need appears. AWS S3 holds images (never the database), and Sentry provides error tracking from day one rather than as an afterthought (basis: structured logging and error tracking belong in from the start).

## References

**Project sources** (verifiable, in this repo):
- `docs/scope/scope.md`: the product intent, the Tracer Bullet build approach, and the foundation and slice ordering this stack must serve.
- Installed community skills that shaped the layer choices: `nextjs` and `nextjs-app-router-patterns` (web rendering split), `nestjs-best-practices` (API structure), `prisma-postgres-setup` and `prisma-client-api` (data access), `neon-postgres` (serverless Postgres), `better-auth-best-practices` (self hosted auth), `threejs-fundamentals` (3D rendering), `tanstack-query`, `zustand`, `zod`, `turborepo`, `tailwind-design-system`, and `aws-sdk-js-v3-usage`.

**Practices & standards**:
- Relational database as the default for relational data (catalog, pricing rules, leads).
- Never build authentication from scratch; use a proven library (Better Auth).
- Serverless has no persistent database connections without a proxy; long lived and connection heavy work belongs on a persistent host.
- Object storage for files, never the database.
- Structured logging and error tracking from day one.
- One shared, runtime validated contract at a service boundary (Zod) to prevent type drift.

**Links** (web verified during the landscape check, mid 2026; this space moves fast, verify current before relying on a version):
- Next.js releases: https://nextjs.org/blog
- react-three-fiber: https://www.npmjs.com/package/@react-three/fiber
- Better Auth (auth library landscape): https://blog.logrocket.com/best-auth-library-nextjs-2026/
- Backend platform comparison (Postgres options): https://www.vibestack.io/blog/supabase-vs-firebase-vs-convex-2026
- Next.js hosting: https://vercel.com/docs/frameworks/full-stack/nextjs

## Tool landscape check (mid 2026 snapshot)

Run once during the design conversation to keep the options current; a compact record so no later step re-fetches. Honest caveat: this space rots fast, treat versions as indicative and verify before pinning.

- **React meta framework**: Next.js 16.3 (stable, mid 2026, Turbopack default, App Router for new work). Alternatives: React Router v7 (Remix), Astro (static first), TanStack Start (early).
- **React 3D**: `@react-three/fiber` 9.6.x (React 19 compatible), `@react-three/drei` 10.7.x, three.js actively maintained by the Poimandres collective.
- **Backend platform**: Supabase (managed Postgres, auth, storage), Convex (TypeScript realtime), Firebase (Firestore, document). The engineer chose self hosted Postgres instead, via Neon (serverless Postgres with pooling and branching).
- **Auth**: Better Auth 1.6.x (active, successor to Auth.js), Clerk (hosted), Auth.js v5 (maintenance mode).
- **Hosting**: Vercel (purpose built for Next.js) chosen for the web; Railway (persistent Node services) chosen for the API; Netlify and Fly.io considered.

Cached for reuse under `docs/.agent-cache/research/` is not written; this section is the record.

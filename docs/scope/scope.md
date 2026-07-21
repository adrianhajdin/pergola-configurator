# Scope: Bioclimatic Pergola Configurator

A public website where homeowners configure a bioclimatic pergola (an opening, louvered roof pergola) in real time 3D, see a live price as they choose options, and submit a quote request. Serves end customers (B2C); leads are managed internally.

**Build approach:** Tracer Bullet (prove the whole pipe with one thin working thread, then thicken each segment).
**Workflow:** Medium (after /develop: /check verify, then /test). The project default rigor tier; architect still gates any feature that needs a decision at every tier; a feature's own tier tag (e.g. `· Full`) overrides it.

## At a glance

| # | Feature | Phase | Status |
|---|---------|-------|--------|
| 1 | Stack & architecture | Foundation | done |
| 2 | Coding standards & tooling | Foundation | done |
| 3 | Data model | Foundation | done |
| 4 | Design system & UI foundation | Foundation | done |
| 5 | Real-time 3D viewer | Slice 1 | done |
| 6 | Pricing engine | Slice 1 | done |
| 7 | Configure & request a quote | Slice 1 | done |
| 8 | Roof & structure options | Slice 2 | done |
| 9 | Add-ons | Slice 3 | done |
| 10 | Smart control | Slice 4 | planned |
| 11 | Admin: catalog, pricing & leads | Slice 5 | planned |
| 12 | Marketing pages & SEO | Slice 6 | planned |

## Foundations

### 1. Stack & architecture
Decide the stack and scaffold a runnable project so every later slice builds on real structure. This is the one place tools and frameworks get chosen.
**Done when:** the stack is recorded in a spec and the empty scaffold boots locally and passes build.
spec [0001](../specs/0001-stack-and-architecture/index.md) · code in `apps/`, `packages/`
- [x] Decide the stack (spec): `/architect stack & architecture`
- [x] Scaffold from the decision: `/develop stack & architecture`
- [x] Verify it: build + typecheck pass across the workspace; web server serves `/` and `/configure`
- [x] Test it: shared pricing + API quote-service unit tests pass

### 2. Coding standards & tooling
Capture conventions from the real scaffolded project, then install lint, format, and pre-commit enforcement.
**Done when:** root `AGENTS.md` reflects the real stack, and lint/format/pre-commit run clean.
code in `AGENTS.md`, `CLAUDE.md`
- [x] Capture conventions + tooling choices: root `AGENTS.md` + thin `CLAUDE.md` written from the real scaffold. (Follow-up: add ESLint/Prettier + pre-commit + CI when hardening.)

### 3. Data model
Core entities everything rests on: the option catalog (categories, options, materials and finishes), pricing rules, saved configurations, and quote requests (leads). A wrong shape here is the costliest thing to redo.
**Done when:** entities and relationships support the configurator, live pricing, admin management, and lead capture without a breaking migration.
spec [0002](../specs/0002-data-model/index.md) · code in `apps/api/prisma/schema.prisma`
- [x] Design it (spec): `/architect data model`
- [x] Build it: `CatalogOption` + `Quote` models, seed (13 options), catalog-driven pricing

### 4. Design system & UI foundation
Visual language, layout primitives, and base components so the configurator and public pages feel cohesive, polished, and accessible.
**Done when:** `design.md` covers type/color/spacing/components, and base components handle focus and keyboard.
spec [0003](../specs/0003-design-system/index.md) · code in `apps/web/design.md`, `apps/web/components/ui/`
- [x] Design it (spec): modern architectural / premium direction
- [x] Build it: tokens (globals.css + tailwind.config), accessible base components

## Slice 1: Core configurator loop

### 5. Real-time 3D viewer
The interactive 3D model of the pergola that updates live as the configuration changes (rotate, zoom). Built thin first (reflects dimensions), extensible to every later option category. This retires the biggest technical risk early.
**Done when:** a parametric pergola renders in 3D, updates live when dimensions change, and rotate/zoom work on desktop and mobile.
spec [0004](../specs/0004-realtime-3d-viewer/index.md) · code in `apps/web/components/configurator/PergolaViewer.tsx`
- [x] Design it (spec): react-three-fiber, parametric geometry from config
- [x] Build it: parametric pergola, OrbitControls rotate/zoom, every option maps to geometry

### 6. Pricing engine · Full
Compute a running price from the current configuration using the catalog's pricing rules. Correctness matters because the number drives customer decisions and leads.
**Done when:** the price updates live as options change, matches the pricing rules for a set of known configurations, and handles missing/invalid selections gracefully.
spec [0005](../specs/0005-pricing-engine/index.md) · code in `packages/shared/src/pricing.ts`
- [x] Design it (spec): one pure `computePrice(config, catalog)`, shared by both tiers
- [x] Build it: per_sqm/flat/per_unit rules, integer cents, graceful on missing selections
- [x] Test it: `pricing.test.ts` (known configs, missing/disabled, determinism) + API tamper test

### 7. Configure & request a quote
The thinnest real thread through the whole loop: set dimensions, watch the 3D viewer and price update live, then submit a quote request that stores the lead. This is the walking skeleton; leans on the viewer and pricing specs.
**Done when:** a visitor can set dimensions, see the 3D and price react live, and submit a valid quote request (with contact details and the full configuration) that is stored and retrievable.
spec [0006](../specs/0006-configure-and-request-a-quote/index.md) · code in `apps/web/components/configurator/`, `apps/api/src/quotes/`
- [x] Design it (spec): browser→API direct calls, server recomputes price, Zod-validated
- [x] Build it: Configurator + QuoteForm (web), `POST /quotes` + `GET /quotes` (API)
- [x] Verify end-to-end: live against Neon — quote created (ref PGL-1E970), stored, and read back via `GET /quotes`; invalid payloads correctly rejected with 400

## Slice 2: Roof & structure options

### 8. Roof & structure options
Thicken the configurator with louver style and orientation, frame color and finish, and mounting type (freestanding vs wall-mounted). Each choice reflects in the 3D viewer and the live price, following the pattern set in Slice 1.
**Done when:** a visitor can pick louver, finish, and mounting options; the 3D and price reflect each; and the selections are captured in the quote request.
code in `apps/web/components/configurator/Controls.tsx`, `PergolaViewer.tsx`
- [x] Build it: louver style + orientation, frame finish swatches, freestanding/wall-mounted; each reflected in 3D + price + quote

## Slice 3: Add-ons

### 9. Add-ons
Add optional extras: LED lighting, heaters, side screens/blinds, and glass walls. Each is a selectable option that adjusts the price and, where visual, the 3D model.
**Done when:** a visitor can add and remove each add-on; price and (where applicable) the 3D update; and the choices carry into the quote request.
code in `apps/web/components/configurator/Controls.tsx`, `PergolaViewer.tsx`
- [x] Build it: LED lighting, infrared heater, zip side screens, sliding glass walls; toggle price + (LED/screens/glass) 3D; carried into the quote

## Slice 4: Smart control

### 10. Smart control · needs a decision
Motorization and automation options: remote/app control and wind/rain automation. New behavior beyond the established option pattern, so it warrants its own decision.
**Done when:** a visitor can select smart-control options, price reflects them, any dependencies between options are enforced, and the choices carry into the quote request.
- [ ] Design it (spec): `/architect smart control`

## Slice 5: Admin

### 11. Admin: catalog, pricing & leads · needs a decision · Full
An internal, access-controlled panel to manage the option catalog, materials/finishes, and pricing rules without a code deploy, and to view incoming quote requests. Introduces admin authentication.
**Done when:** an authenticated admin can create/edit/disable options and pricing rules that the live configurator reflects, and can browse and read submitted quote requests.
- [ ] Design it (spec): `/architect admin: catalog, pricing & leads`

## Slice 6: Marketing pages & SEO

### 12. Marketing pages & SEO · needs a decision
Public pages beyond the configurator (home, gallery, about, FAQ) that draw visitors in and route them to the configurator, with SEO built in across all public pages.
**Done when:** the public pages render and link into the configurator; every public page has proper metadata, social cards, and a sitemap; and pages are server-rendered for search engines.
- [ ] Design it (spec): `/architect marketing pages & SEO`

## Deferred
Out of scope for the current build pass, kept so the plan stays honest.
- **User accounts & saved configs**: sign in, save and return to a configuration, share a link · needs a decision
- **Email notifications**: quote confirmation to the customer and a lead alert to sales · needs a decision
- **Analytics & conversion tracking**: measure the configurator funnel and quote submissions · needs a decision
- **Cookie consent / GDPR**: consent banner and privacy handling for EU visitors · needs a decision
- **Multi-language (i18n)**: serve the configurator and pages in more than one language · needs a decision
- **AR preview**: view the configured pergola in the visitor's own space · needs a decision
- **Full online purchase**: pricing plus checkout and order handling · needs a decision · Full

## Legend

**The decision box.** Every not-yet-designed feature carries exactly one, the sub-task whose label ends with `(spec)`. Skills locate it by that `(spec)` suffix, not by an exact label.

**Feature lifecycle**: `planned` → `in-progress` → `done`, plus `existing` (pre-workflow) and `dropped` (de-scoped, kept for history). A not-yet-designed feature shows one box (its entry command). When `/architect` captures the spec it fills in the built-ready shape: `Design it` ticked, spec linked, `Build it: /develop <feature>` with 2 to 5 milestones rolled up from the spec, then `Verify it` and `Test it` boxes. Atomic build tasks live in the spec's `## Build plan`, never here. The next step is always the first unticked box.

- **needs a decision** = run `/architect` first; the tag drops once the spec is captured. A feature with no tag goes straight to `/develop`.
- **Workflow tier tag** beside a heading (e.g. `· Full`) overrides the project default `**Workflow:**` tier for that one feature; no tag = inherit.
- **Workflow** (header line) is the project default: after `/develop`, **Medium** runs `/check verify` then `/test`, and `/test` (with verify passed) closes a feature to `done`. **Full** adds a fresh-model `/check review` then `/document`. An `Assumed` spec blocks `done` until `/architect` ratifies it, and `/architect` gates any feature that needs a decision at every tier.
- **Pointer line** (`spec <n> · code in <path>`): the spec link added by `/architect`, the code path by `/develop`.

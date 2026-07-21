// Repo-root Vercel serverless entrypoint. Deployed from the monorepo root so the
// pnpm workspace resolves during install/build. It only re-exports the compiled
// handler in apps/api/dist (built by `nest build`); that file resolves its own
// NestJS/Prisma dependencies from apps/api/node_modules, which the Vercel file
// tracer then includes. Requiring @nestjs/* directly from here would fail,
// because those deps are not hoisted to the repo-root node_modules.
module.exports = require("../apps/api/dist/serverless.js").default;

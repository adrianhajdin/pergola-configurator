// Vercel serverless entrypoint for the NestJS API.
// Requires the COMPILED output (dist/, produced by `nest build` in the Vercel
// build step) so NestJS's dependency-injection metadata is intact — bundling
// TypeScript source with esbuild would strip that metadata and break DI.
const { NestFactory } = require("@nestjs/core");
const { ExpressAdapter } = require("@nestjs/platform-express");
const express = require("express");
const { AppModule } = require("../dist/app.module.js");

const expressApp = express();
let bootstrapPromise;

async function bootstrap() {
  const app = await NestFactory.create(
    AppModule,
    new ExpressAdapter(expressApp),
    { logger: ["error", "warn"] },
  );
  const origins = (process.env.WEB_ORIGIN ?? "")
    .split(",")
    .map((o) => o.trim())
    .filter(Boolean);
  app.enableCors({ origin: [...origins, /\.vercel\.app$/], credentials: false });
  app.setGlobalPrefix("api");
  await app.init();
  return expressApp;
}

module.exports = async (req, res) => {
  if (!bootstrapPromise) bootstrapPromise = bootstrap();
  const server = await bootstrapPromise;
  server(req, res);
};

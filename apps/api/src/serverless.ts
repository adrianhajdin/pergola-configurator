// Serverless handler, compiled by `nest build` into apps/api/dist/serverless.js.
// It lives here (not at the repo root) so that Vercel's file tracer resolves the
// NestJS/Prisma dependencies from apps/api/node_modules. The repo-root function
// (api/index.js) only re-exports the compiled output of this file.
import { NestFactory } from "@nestjs/core";
import { ExpressAdapter } from "@nestjs/platform-express";
import express from "express";
import { AppModule } from "./app.module";

const expressApp = express();
let bootstrapPromise: Promise<express.Express> | undefined;

async function bootstrap(): Promise<express.Express> {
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

export default async function handler(
  req: express.Request,
  res: express.Response,
): Promise<void> {
  if (!bootstrapPromise) bootstrapPromise = bootstrap();
  const server = await bootstrapPromise;
  server(req, res);
}

import "reflect-metadata";
import { NestFactory } from "@nestjs/core";
import { Logger } from "@nestjs/common";
import { AppModule } from "./app.module";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // CORS: the website (Vercel) and local dev call the API from another origin.
  // Public config/price/quote calls carry no cookie, so credentials stay off;
  // admin bearer tokens (Slice 5) also do not need credentialed CORS.
  const origins = (process.env.WEB_ORIGIN ?? "http://localhost:3000")
    .split(",")
    .map((o) => o.trim())
    .filter(Boolean);
  app.enableCors({
    origin: [...origins, /\.vercel\.app$/],
    credentials: false,
  });

  app.setGlobalPrefix("api");

  const port = Number(process.env.PORT ?? 4000);
  await app.listen(port);
  new Logger("Bootstrap").log(`Pergola API listening on http://localhost:${port}/api`);
}

void bootstrap();

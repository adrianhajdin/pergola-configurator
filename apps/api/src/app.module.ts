import { Module } from "@nestjs/common";
import { PrismaModule } from "./prisma/prisma.module";
import { CatalogModule } from "./catalog/catalog.module";
import { PriceModule } from "./price/price.module";
import { QuotesModule } from "./quotes/quotes.module";
import { HealthController } from "./health/health.controller";

@Module({
  imports: [PrismaModule, CatalogModule, PriceModule, QuotesModule],
  controllers: [HealthController],
})
export class AppModule {}

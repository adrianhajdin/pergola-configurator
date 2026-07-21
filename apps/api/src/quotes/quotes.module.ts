import { Module } from "@nestjs/common";
import { CatalogModule } from "../catalog/catalog.module";
import { QuotesController } from "./quotes.controller";
import { QuotesService } from "./quotes.service";

@Module({
  imports: [CatalogModule],
  controllers: [QuotesController],
  providers: [QuotesService],
})
export class QuotesModule {}

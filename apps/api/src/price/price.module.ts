import { Module } from "@nestjs/common";
import { CatalogModule } from "../catalog/catalog.module";
import { PriceController } from "./price.controller";

@Module({
  imports: [CatalogModule],
  controllers: [PriceController],
})
export class PriceModule {}

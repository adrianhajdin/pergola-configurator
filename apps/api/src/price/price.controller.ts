import { Body, Controller, Post } from "@nestjs/common";
import {
  computePrice,
  PergolaConfigSchema,
  type PergolaConfig,
  type PriceBreakdown,
} from "@pergola/shared";
import { ZodValidationPipe } from "../common/zod-validation.pipe";
import { CatalogService } from "../catalog/catalog.service";

@Controller("price")
export class PriceController {
  constructor(private readonly catalog: CatalogService) {}

  /**
   * POST /price -> the authoritative price for a config. The website computes
   * the live price itself with the same shared engine for instant feedback;
   * this endpoint exists for server-side or verification use with the same code.
   */
  @Post()
  async price(
    @Body(new ZodValidationPipe(PergolaConfigSchema)) config: PergolaConfig,
  ): Promise<PriceBreakdown> {
    const catalog = await this.catalog.getCatalog();
    return computePrice(config, catalog);
  }
}

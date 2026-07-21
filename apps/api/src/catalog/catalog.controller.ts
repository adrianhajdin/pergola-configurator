import { Controller, Get } from "@nestjs/common";
import type { Catalog } from "@pergola/shared";
import { CatalogService } from "./catalog.service";

@Controller("catalog")
export class CatalogController {
  constructor(private readonly catalog: CatalogService) {}

  /** GET /catalog -> the full enabled option catalog. Public. */
  @Get()
  getCatalog(): Promise<Catalog> {
    return this.catalog.getCatalog();
  }
}

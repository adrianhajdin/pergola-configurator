import { Injectable } from "@nestjs/common";
import type { Catalog, CatalogOption } from "@pergola/shared";
import { PrismaService } from "../prisma/prisma.service";

/** The trading currency for the whole catalog. */
const CURRENCY = "EUR";

@Injectable()
export class CatalogService {
  constructor(private readonly prisma: PrismaService) {}

  /** The full enabled catalog the configurator loads at start. */
  async getCatalog(): Promise<Catalog> {
    const rows = await this.prisma.catalogOption.findMany({
      where: { enabled: true },
      orderBy: [{ category: "asc" }, { sortOrder: "asc" }],
    });
    return { currency: CURRENCY, options: rows.map(toOption) };
  }
}

/** Map a Prisma row to the shared CatalogOption shape. */
function toOption(row: {
  id: string;
  code: string;
  category: string;
  name: string;
  description: string | null;
  priceType: string;
  priceCents: number;
  unitDivisorMm: number | null;
  swatchHex: string | null;
  imageUrl: string | null;
  enabled: boolean;
  sortOrder: number;
  metadata: unknown;
}): CatalogOption {
  return {
    id: row.id,
    code: row.code,
    category: row.category as CatalogOption["category"],
    name: row.name,
    description: row.description,
    priceType: row.priceType as CatalogOption["priceType"],
    priceCents: row.priceCents,
    unitDivisorMm: row.unitDivisorMm,
    swatchHex: row.swatchHex,
    imageUrl: row.imageUrl,
    enabled: row.enabled,
    sortOrder: row.sortOrder,
    metadata: (row.metadata as Record<string, unknown> | null) ?? null,
  };
}

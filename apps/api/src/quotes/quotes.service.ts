import { Injectable } from "@nestjs/common";
import { randomUUID } from "node:crypto";
import {
  computePrice,
  type QuoteRequest,
  type QuoteResponse,
  type QuoteRecord,
  type PergolaConfig,
  type PriceBreakdown,
} from "@pergola/shared";
import { PrismaService } from "../prisma/prisma.service";
import { CatalogService } from "../catalog/catalog.service";

@Injectable()
export class QuotesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly catalog: CatalogService,
  ) {}

  /**
   * Store a new lead. The price is recomputed server-side against the current
   * catalog (the authoritative number); the client snapshot is a record of what
   * the customer saw but is never trusted for the stored total.
   */
  async create(input: QuoteRequest): Promise<QuoteResponse> {
    const catalog = await this.catalog.getCatalog();
    const price = computePrice(input.config, catalog);
    const reference = `PGL-${randomUUID().replace(/-/g, "").slice(0, 5).toUpperCase()}`;

    const row = await this.prisma.quote.create({
      data: {
        reference,
        fullName: input.contact.fullName,
        email: input.contact.email,
        phone: emptyToNull(input.contact.phone),
        postalCode: emptyToNull(input.contact.postalCode),
        message: emptyToNull(input.contact.message),
        config: input.config as unknown as object,
        priceSnapshot: price as unknown as object,
        totalCents: price.totalCents,
        currency: price.currency,
      },
      select: { id: true, reference: true, createdAt: true },
    });

    return {
      id: row.id,
      reference: row.reference,
      createdAt: row.createdAt.toISOString(),
    };
  }

  /** List leads for admin (Slice 5), newest first. */
  async list(): Promise<QuoteRecord[]> {
    const rows = await this.prisma.quote.findMany({
      orderBy: { createdAt: "desc" },
    });
    return rows.map((r) => ({
      id: r.id,
      reference: r.reference,
      createdAt: r.createdAt.toISOString(),
      contact: {
        fullName: r.fullName,
        email: r.email,
        phone: r.phone ?? "",
        postalCode: r.postalCode ?? "",
        message: r.message ?? "",
      },
      config: r.config as unknown as PergolaConfig,
      priceSnapshot: r.priceSnapshot as unknown as PriceBreakdown,
      status: r.status as QuoteRecord["status"],
    }));
  }
}

function emptyToNull(v: string | undefined): string | null {
  return v && v.trim() !== "" ? v : null;
}

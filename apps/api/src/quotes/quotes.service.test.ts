import { describe, it, expect, vi } from "vitest";
import { computePrice, DEFAULT_CONFIG, type Catalog } from "@pergola/shared";
import { QuotesService } from "./quotes.service";

const catalog: Catalog = {
  currency: "EUR",
  options: [
    {
      id: "1",
      code: "base-structure",
      category: "base",
      name: "Structure",
      priceType: "base",
      priceCents: 32000,
      enabled: true,
      sortOrder: 0,
    },
    {
      id: "2",
      code: "mounting-freestanding",
      category: "mounting",
      name: "Freestanding",
      priceType: "flat",
      priceCents: 45000,
      enabled: true,
      sortOrder: 0,
    },
    {
      id: "3",
      code: "louver-flat",
      category: "louver",
      name: "Flat",
      priceType: "per_sqm",
      priceCents: 0,
      enabled: true,
      sortOrder: 0,
    },
    {
      id: "4",
      code: "finish-anthracite",
      category: "finish",
      name: "Anthracite",
      priceType: "flat",
      priceCents: 0,
      enabled: true,
      sortOrder: 0,
    },
  ],
};

describe("QuotesService.create", () => {
  it("recomputes the price server-side and stores the authoritative total", async () => {
    const created = vi.fn(async ({ data }: { data: Record<string, unknown> }) => ({
      id: "q1",
      reference: data.reference as string,
      createdAt: new Date("2026-07-21T00:00:00Z"),
    }));
    const prisma = { quote: { create: created } } as never;
    const catalogService = { getCatalog: async () => catalog } as never;
    const service = new QuotesService(prisma, catalogService);

    // A client sends a deliberately wrong (too-low) price snapshot.
    const tampered = computePrice(DEFAULT_CONFIG, catalog);
    const res = await service.create({
      contact: { fullName: "Ada Lovelace", email: "ada@example.com" },
      config: DEFAULT_CONFIG,
      priceSnapshot: { ...tampered, totalCents: 1 },
    });

    expect(res.reference).toMatch(/^PGL-[A-Z0-9]{5}$/);
    const storedTotal = created.mock.calls[0]![0].data.totalCents;
    // area 12 sqm * 320 = 3840 + freestanding 450 = 4290 EUR = 429000 cents
    expect(storedTotal).toBe(429000);
    expect(storedTotal).not.toBe(1); // client snapshot never trusted
  });
});

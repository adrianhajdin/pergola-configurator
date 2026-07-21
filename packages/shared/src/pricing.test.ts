import { describe, it, expect } from "vitest";
import { computePrice } from "./pricing.js";
import { DEFAULT_CONFIG, type PergolaConfig } from "./config.js";
import type { Catalog } from "./catalog.js";

const catalog: Catalog = {
  currency: "EUR",
  options: [
    {
      id: "1",
      code: "base-structure",
      category: "base",
      name: "Aluminium structure",
      priceType: "base",
      priceCents: 32000, // EUR 320 / sqm
      enabled: true,
      sortOrder: 0,
    },
    {
      id: "2",
      code: "louver-flat",
      category: "louver",
      name: "Flat louvers",
      priceType: "per_sqm",
      priceCents: 8000, // EUR 80 / sqm
      enabled: true,
      sortOrder: 0,
    },
    {
      id: "3",
      code: "finish-anthracite",
      category: "finish",
      name: "Anthracite",
      priceType: "flat",
      priceCents: 0,
      enabled: true,
      sortOrder: 0,
    },
    {
      id: "4",
      code: "mounting-freestanding",
      category: "mounting",
      name: "Freestanding",
      priceType: "flat",
      priceCents: 45000, // EUR 450
      enabled: true,
      sortOrder: 0,
    },
    {
      id: "5",
      code: "addon-led",
      category: "addon",
      name: "LED lighting",
      priceType: "per_unit",
      priceCents: 12000, // EUR 120 per 1000mm
      unitDivisorMm: 1000,
      enabled: true,
      sortOrder: 0,
    },
    {
      id: "6",
      code: "addon-disabled",
      category: "addon",
      name: "Disabled extra",
      priceType: "flat",
      priceCents: 99900,
      enabled: false,
      sortOrder: 1,
    },
  ],
};

describe("computePrice", () => {
  it("prices the default 4.0 x 3.0 m pergola from known rules", () => {
    // area = 4 * 3 = 12 sqm
    // base: 12 * 320 = 3840; louver: 12 * 80 = 960; finish: 0;
    // mounting freestanding: 450; led: ceil(4000/1000)=4 * 120 = 480
    const price = computePrice(DEFAULT_CONFIG, catalog);
    const withLed: PergolaConfig = { ...DEFAULT_CONFIG, addOns: ["addon-led"] };
    const priced = computePrice(withLed, catalog);

    expect(price.areaSqm).toBe(12);
    expect(price.totalCents).toBe(384000 + 96000 + 0 + 45000); // no add-ons = 525000
    expect(priced.totalCents).toBe(525000 + 48000); // + LED 480 = 573000
  });

  it("skips missing and disabled selections without throwing", () => {
    const broken: PergolaConfig = {
      ...DEFAULT_CONFIG,
      louverStyle: "does-not-exist",
      addOns: ["addon-disabled", "also-missing"],
    };
    const price = computePrice(broken, catalog);
    // base 3840 + finish 0 + mounting 450, no louver, no add-ons
    expect(price.totalCents).toBe(384000 + 0 + 45000);
    expect(price.lines.some((l) => l.code === "addon-disabled")).toBe(false);
  });

  it("is deterministic", () => {
    expect(computePrice(DEFAULT_CONFIG, catalog)).toEqual(
      computePrice(DEFAULT_CONFIG, catalog),
    );
  });
});

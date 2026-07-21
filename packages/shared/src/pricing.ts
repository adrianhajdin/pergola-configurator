import { footprintSqm, type PergolaConfig } from "./config.js";
import type { Catalog, CatalogOption } from "./catalog.js";
import type { PriceBreakdown, PriceLine } from "./price.js";

/**
 * The pricing engine. A pure function of (config, catalog): given the same
 * inputs it always returns the same breakdown. It lives in the shared package
 * so the website computes the live price instantly on every change AND the API
 * computes the authoritative price for a stored lead with the exact same code.
 * No float money: every amount is integer cents, rounded once at the sqm lines.
 *
 * Missing or disabled selections are skipped, not fatal, so a half-built or
 * stale configuration still yields a valid (if partial) price.
 */
export function computePrice(
  config: PergolaConfig,
  catalog: Catalog,
): PriceBreakdown {
  const enabled = catalog.options.filter((o) => o.enabled);
  const byCode = new Map(enabled.map((o) => [o.code, o]));
  const areaSqm = footprintSqm(config.dimensions);
  const widthMm = config.dimensions.widthMm;
  const currency = catalog.currency;

  const lines: PriceLine[] = [];
  const pushLine = (opt: CatalogOption | undefined) => {
    if (!opt) return;
    const { amountCents, detail } = amountFor(opt, areaSqm, widthMm, currency);
    lines.push({
      code: opt.code,
      label: opt.name,
      category: opt.category,
      amountCents,
      detail,
    });
  };

  // 1. Base structure (the single enabled option in the "base" category).
  pushLine(enabled.find((o) => o.category === "base"));
  // 2. Louver style.
  pushLine(byCode.get(config.louverStyle));
  // 3. Frame finish.
  pushLine(byCode.get(config.frameFinish));
  // 4. Mounting (enum bridged to a catalog code).
  pushLine(byCode.get(`mounting-${config.mounting}`));
  // 5. Add-ons (each an option code), in catalog order for a stable breakdown.
  const selected = new Set(config.addOns);
  for (const opt of enabled) {
    if (opt.category === "addon" && selected.has(opt.code)) pushLine(opt);
  }

  const subtotalCents = lines.reduce((sum, l) => sum + l.amountCents, 0);
  return {
    currency,
    areaSqm: round1(areaSqm),
    lines,
    subtotalCents,
    totalCents: subtotalCents,
  };
}

/**
 * The price contribution of a single option under the given config, in cents.
 * Used by the UI to show a "+EUR x" hint next to each choice without repricing
 * the whole configuration.
 */
export function optionAmountCents(
  opt: CatalogOption,
  config: PergolaConfig,
): number {
  return amountFor(
    opt,
    footprintSqm(config.dimensions),
    config.dimensions.widthMm,
    "EUR",
  ).amountCents;
}

function amountFor(
  opt: CatalogOption,
  areaSqm: number,
  widthMm: number,
  currency: string,
): { amountCents: number; detail: string } {
  switch (opt.priceType) {
    case "base":
    case "per_sqm": {
      const amountCents = Math.round(opt.priceCents * areaSqm);
      return {
        amountCents,
        detail: `${round1(areaSqm)} sqm x ${formatMoney(opt.priceCents, currency)}/sqm`,
      };
    }
    case "flat":
      return { amountCents: opt.priceCents, detail: "fixed" };
    case "per_unit": {
      const divisor = opt.unitDivisorMm ?? 1000;
      const count = Math.max(1, Math.ceil(widthMm / divisor));
      return {
        amountCents: opt.priceCents * count,
        detail: `${count} x ${formatMoney(opt.priceCents, currency)}`,
      };
    }
  }
}

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

/** Format integer cents as a currency string for display, e.g. 129900 -> "EUR 1,299". */
export function formatMoney(
  cents: number,
  currency: string,
  locale = "en-IE",
): string {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    maximumFractionDigits: cents % 100 === 0 ? 0 : 2,
  }).format(cents / 100);
}

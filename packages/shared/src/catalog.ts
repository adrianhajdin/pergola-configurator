import { z } from "zod";

/**
 * Catalog categories. "dimensions" is parametric (priced per square metre of
 * base structure); the rest are discrete, selectable options. "addon" groups
 * the optional extras (LED, heater, screens, glass) that a visitor toggles on.
 */
export const OptionCategorySchema = z.enum([
  "base",
  "louver",
  "finish",
  "mounting",
  "addon",
]);
export type OptionCategory = z.infer<typeof OptionCategorySchema>;

/**
 * How an option contributes to the price.
 * - `base`     : the structural base, multiplied by roof area (per sqm).
 * - `per_sqm`  : amount per square metre of roof area.
 * - `flat`     : a fixed amount added once when selected.
 * - `per_unit` : amount per unit; `unitDivisorMm` turns a dimension into a count
 *                (e.g. one screen panel per 1000mm of width).
 */
export const PriceTypeSchema = z.enum(["base", "per_sqm", "flat", "per_unit"]);
export type PriceType = z.infer<typeof PriceTypeSchema>;

export const CatalogOptionSchema = z.object({
  id: z.string(),
  /** Stable machine code referenced by a config (e.g. "finish-anthracite"). */
  code: z.string().min(1),
  category: OptionCategorySchema,
  name: z.string().min(1),
  description: z.string().nullable().optional(),
  priceType: PriceTypeSchema,
  /** Amount in minor currency units (cents), integer, to avoid float drift. */
  priceCents: z.number().int(),
  /** For per_unit pricing: mm of the driving dimension per chargeable unit. */
  unitDivisorMm: z.number().int().positive().nullable().optional(),
  /** Hex swatch for finish options shown in the UI. */
  swatchHex: z
    .string()
    .regex(/^#([0-9a-fA-F]{6})$/)
    .nullable()
    .optional(),
  imageUrl: z.string().url().nullable().optional(),
  enabled: z.boolean(),
  sortOrder: z.number().int(),
  /** Free-form extras (viewer hints, defaults) that don't warrant a column. */
  metadata: z.record(z.string(), z.unknown()).nullable().optional(),
});
export type CatalogOption = z.infer<typeof CatalogOptionSchema>;

/** The whole catalog the configurator loads at start. */
export const CatalogSchema = z.object({
  currency: z.string().length(3),
  options: z.array(CatalogOptionSchema),
});
export type Catalog = z.infer<typeof CatalogSchema>;

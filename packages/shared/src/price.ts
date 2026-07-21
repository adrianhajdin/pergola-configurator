import { z } from "zod";

/** One line in the price breakdown, so the UI can show what drives the total. */
export const PriceLineSchema = z.object({
  code: z.string(),
  label: z.string(),
  category: z.string(),
  /** Amount contributed by this line, in cents. */
  amountCents: z.number().int(),
  /** Human hint at how it was computed, e.g. "12.0 sqm x EUR 320/sqm". */
  detail: z.string().optional(),
});
export type PriceLine = z.infer<typeof PriceLineSchema>;

export const PriceBreakdownSchema = z.object({
  currency: z.string().length(3),
  /** Roof area the per-sqm lines were computed against. */
  areaSqm: z.number(),
  lines: z.array(PriceLineSchema),
  subtotalCents: z.number().int(),
  /** Total the customer sees; equals subtotal today (no tax/discount yet). */
  totalCents: z.number().int(),
});
export type PriceBreakdown = z.infer<typeof PriceBreakdownSchema>;

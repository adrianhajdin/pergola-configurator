import { z } from "zod";
import { PergolaConfigSchema } from "./config.js";
import { PriceBreakdownSchema } from "./price.js";

/** Contact details captured with a quote request (the lead). */
export const ContactSchema = z.object({
  fullName: z.string().min(2).max(120),
  email: z.string().email(),
  phone: z.string().min(6).max(40).optional().or(z.literal("")),
  postalCode: z.string().max(20).optional().or(z.literal("")),
  message: z.string().max(2000).optional().or(z.literal("")),
});
export type Contact = z.infer<typeof ContactSchema>;

/**
 * The payload the website POSTs to create a lead. Carries the full config and a
 * price snapshot so the lead is self-contained even if catalog/pricing changes
 * later. The server recomputes the price server-side; the snapshot is a record
 * of what the customer saw.
 */
export const QuoteRequestSchema = z.object({
  contact: ContactSchema,
  config: PergolaConfigSchema,
  priceSnapshot: PriceBreakdownSchema,
});
export type QuoteRequest = z.infer<typeof QuoteRequestSchema>;

export const QuoteResponseSchema = z.object({
  id: z.string(),
  /** Short human reference shown to the customer, e.g. "PGL-8F3A2". */
  reference: z.string(),
  createdAt: z.string(),
});
export type QuoteResponse = z.infer<typeof QuoteResponseSchema>;

/** Admin/read view of a stored lead (Slice 5). */
export const QuoteRecordSchema = QuoteResponseSchema.extend({
  contact: ContactSchema,
  config: PergolaConfigSchema,
  priceSnapshot: PriceBreakdownSchema,
  status: z.enum(["new", "contacted", "won", "lost"]),
});
export type QuoteRecord = z.infer<typeof QuoteRecordSchema>;

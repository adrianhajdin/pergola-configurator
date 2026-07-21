import { describe, it, expect } from "vitest";
import { BadRequestException } from "@nestjs/common";
import { QuoteRequestSchema, DEFAULT_CONFIG, computePrice } from "@pergola/shared";
import { ZodValidationPipe } from "./zod-validation.pipe";

const meta = { type: "body" as const, metatype: undefined, data: undefined };

describe("ZodValidationPipe", () => {
  const pipe = new ZodValidationPipe(QuoteRequestSchema);

  it("returns parsed data for a valid payload", () => {
    const price = computePrice(DEFAULT_CONFIG, { currency: "EUR", options: [] });
    const body = {
      contact: { fullName: "Ada Lovelace", email: "ada@example.com" },
      config: DEFAULT_CONFIG,
      priceSnapshot: price,
    };
    expect(pipe.transform(body, meta)).toMatchObject({
      contact: { email: "ada@example.com" },
    });
  });

  it("throws BadRequestException (not a raw ZodError) for invalid input", () => {
    // Regression: the schema's zod copy differs from the API's, so an
    // instanceof check would have leaked a 500. safeParse must catch it as 400.
    const bad = {
      contact: { fullName: "X", email: "not-an-email" },
      config: DEFAULT_CONFIG,
      priceSnapshot: { currency: "EUR", areaSqm: 0, lines: [], subtotalCents: 0, totalCents: 0 },
    };
    expect(() => pipe.transform(bad, meta)).toThrow(BadRequestException);
  });
});

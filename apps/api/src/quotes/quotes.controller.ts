import { Body, Controller, Get, Post } from "@nestjs/common";
import {
  QuoteRequestSchema,
  type QuoteRequest,
  type QuoteResponse,
  type QuoteRecord,
} from "@pergola/shared";
import { ZodValidationPipe } from "../common/zod-validation.pipe";
import { QuotesService } from "./quotes.service";

@Controller("quotes")
export class QuotesController {
  constructor(private readonly quotes: QuotesService) {}

  /** POST /quotes -> create a lead. Public; body validated against the shared schema. */
  @Post()
  create(
    @Body(new ZodValidationPipe(QuoteRequestSchema)) body: QuoteRequest,
  ): Promise<QuoteResponse> {
    return this.quotes.create(body);
  }

  /**
   * GET /quotes -> list leads. Reserved for admin (Slice 5); it will be guarded
   * once admin auth lands. Kept here so the lead is retrievable end-to-end now.
   */
  @Get()
  list(): Promise<QuoteRecord[]> {
    return this.quotes.list();
  }
}

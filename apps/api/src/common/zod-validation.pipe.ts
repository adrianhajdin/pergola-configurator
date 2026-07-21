import {
  ArgumentMetadata,
  BadRequestException,
  PipeTransform,
} from "@nestjs/common";
import type { ZodSchema } from "zod";

/**
 * Validates a request body against a shared Zod schema at the API boundary, so a
 * bad payload fails here with a 400, not deep inside a service. Use as
 * `@Body(new ZodValidationPipe(SomeSchema))`.
 *
 * Uses `safeParse` rather than a try/catch on `instanceof ZodError`: the schema
 * comes from the shared package (its own copy of zod), so an `instanceof` check
 * against the API's copy of zod would fail across the module boundary and let a
 * raw ZodError escape as a 500.
 */
export class ZodValidationPipe implements PipeTransform {
  constructor(private readonly schema: ZodSchema) {}

  transform(value: unknown, _metadata: ArgumentMetadata) {
    const result = this.schema.safeParse(value);
    if (!result.success) {
      throw new BadRequestException({
        message: "Validation failed",
        issues: result.error.issues.map((i) => ({
          path: i.path.join("."),
          message: i.message,
        })),
      });
    }
    return result.data;
  }
}

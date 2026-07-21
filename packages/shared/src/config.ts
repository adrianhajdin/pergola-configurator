import { z } from "zod";

/**
 * Physical bounds for a bioclimatic pergola, in millimetres.
 * These are product limits (structural + manufacturing), enforced on both tiers
 * so the 3D viewer, the price, and the stored lead can never disagree.
 */
export const DIMENSION_LIMITS = {
  widthMm: { min: 2000, max: 7000, step: 100, default: 4000 },
  depthMm: { min: 2000, max: 6000, step: 100, default: 3000 },
  heightMm: { min: 2200, max: 3200, step: 50, default: 2600 },
} as const;

export const DimensionsSchema = z.object({
  widthMm: z
    .number()
    .int()
    .min(DIMENSION_LIMITS.widthMm.min)
    .max(DIMENSION_LIMITS.widthMm.max),
  depthMm: z
    .number()
    .int()
    .min(DIMENSION_LIMITS.depthMm.min)
    .max(DIMENSION_LIMITS.depthMm.max),
  heightMm: z
    .number()
    .int()
    .min(DIMENSION_LIMITS.heightMm.min)
    .max(DIMENSION_LIMITS.heightMm.max),
});
export type Dimensions = z.infer<typeof DimensionsSchema>;

/** Orientation of the louver blades in the opening roof. Drives the 3D model. */
export const LouverOrientationSchema = z.enum(["horizontal", "vertical"]);
export type LouverOrientation = z.infer<typeof LouverOrientationSchema>;

/** How the pergola meets the ground/building. Drives the 3D model and pricing. */
export const MountingSchema = z.enum(["freestanding", "wall_mounted"]);
export type Mounting = z.infer<typeof MountingSchema>;

/**
 * The full configuration a visitor builds. Catalog-driven fields hold an option
 * `code` (looked up against the catalog for price + label); enum fields hold
 * cases the 3D viewer switches on directly. Everything has a sensible default so
 * a fresh configurator renders a valid pergola immediately.
 */
export const PergolaConfigSchema = z.object({
  dimensions: DimensionsSchema,
  /** Catalog option code, category "louver" (e.g. "louver-flat"). */
  louverStyle: z.string().min(1),
  louverOrientation: LouverOrientationSchema,
  /** Catalog option code, category "finish" (e.g. "finish-anthracite"). */
  frameFinish: z.string().min(1),
  mounting: MountingSchema,
  /** Catalog option codes, category "addon" (e.g. ["addon-led", "addon-heater"]). */
  addOns: z.array(z.string().min(1)),
});
export type PergolaConfig = z.infer<typeof PergolaConfigSchema>;

/** The default configuration used to seed a fresh configurator session. */
export const DEFAULT_CONFIG: PergolaConfig = {
  dimensions: {
    widthMm: DIMENSION_LIMITS.widthMm.default,
    depthMm: DIMENSION_LIMITS.depthMm.default,
    heightMm: DIMENSION_LIMITS.heightMm.default,
  },
  louverStyle: "louver-flat",
  louverOrientation: "horizontal",
  frameFinish: "finish-anthracite",
  mounting: "freestanding",
  addOns: [],
};

/** Roof area in square metres, derived from footprint. Used by per-sqm pricing. */
export function footprintSqm(d: Dimensions): number {
  return (d.widthMm / 1000) * (d.depthMm / 1000);
}

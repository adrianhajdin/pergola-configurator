import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

/**
 * The starter catalog. Prices are in integer cents. This covers every category
 * the configurator uses across Slices 1-3, so no reseed is needed as options are
 * turned on. An admin can edit all of this in Slice 5.
 */
const OPTIONS = [
  // --- Base structure (parametric, per sqm of roof) ---
  {
    code: "base-structure",
    category: "base",
    name: "Aluminium bioclimatic structure",
    description: "Powder-coated aluminium frame with motorised louvered roof.",
    priceType: "base",
    priceCents: 32000, // EUR 320 / sqm
    sortOrder: 0,
  },

  // --- Louver style ---
  {
    code: "louver-flat",
    category: "louver",
    name: "Flat louvers",
    description: "Clean flat blades, contemporary profile.",
    priceType: "per_sqm",
    priceCents: 0,
    sortOrder: 0,
    metadata: { bladeProfile: "flat" },
  },
  {
    code: "louver-aero",
    category: "louver",
    name: "Aerofoil louvers",
    description: "Aerodynamic blades for quieter operation and larger spans.",
    priceType: "per_sqm",
    priceCents: 6500, // EUR 65 / sqm
    sortOrder: 1,
    metadata: { bladeProfile: "aero" },
  },

  // --- Frame finish (swatch driven) ---
  {
    code: "finish-anthracite",
    category: "finish",
    name: "Anthracite grey",
    priceType: "flat",
    priceCents: 0,
    swatchHex: "#3A3D40",
    sortOrder: 0,
  },
  {
    code: "finish-white",
    category: "finish",
    name: "Traffic white",
    priceType: "flat",
    priceCents: 0,
    swatchHex: "#F2F0EB",
    sortOrder: 1,
  },
  {
    code: "finish-bronze",
    category: "finish",
    name: "Bronze",
    priceType: "flat",
    priceCents: 24000, // EUR 240
    swatchHex: "#6E5A43",
    sortOrder: 2,
  },
  {
    code: "finish-wood",
    category: "finish",
    name: "Wood-effect oak",
    priceType: "flat",
    priceCents: 39000, // EUR 390
    swatchHex: "#9C6B3F",
    sortOrder: 3,
  },

  // --- Mounting (code must be mounting-<enum value>) ---
  {
    code: "mounting-freestanding",
    category: "mounting",
    name: "Freestanding (4 posts)",
    description: "Stands alone on four posts, place it anywhere.",
    priceType: "flat",
    priceCents: 45000, // EUR 450
    sortOrder: 0,
  },
  {
    code: "mounting-wall_mounted",
    category: "mounting",
    name: "Wall-mounted (2 posts)",
    description: "Attaches to the house wall on two posts.",
    priceType: "flat",
    priceCents: 0,
    sortOrder: 1,
  },

  // --- Add-ons ---
  {
    code: "addon-led",
    category: "addon",
    name: "Perimeter LED lighting",
    description: "Dimmable LED strip integrated into the frame.",
    priceType: "per_unit",
    priceCents: 12000, // EUR 120 per 1000mm of width
    unitDivisorMm: 1000,
    sortOrder: 0,
    metadata: { visual: true },
  },
  {
    code: "addon-heater",
    category: "addon",
    name: "Infrared heater",
    description: "Ceiling-mounted radiant heater for cooler evenings.",
    priceType: "flat",
    priceCents: 78000, // EUR 780
    sortOrder: 1,
  },
  {
    code: "addon-screen",
    category: "addon",
    name: "Zip side screens",
    description: "Wind- and sun-blocking fabric screens per side.",
    priceType: "per_unit",
    priceCents: 34000, // EUR 340 per 1000mm of width
    unitDivisorMm: 1000,
    sortOrder: 2,
    metadata: { visual: true },
  },
  {
    code: "addon-glass",
    category: "addon",
    name: "Sliding glass walls",
    description: "Frameless glass sliding panels to fully enclose one side.",
    priceType: "per_sqm",
    priceCents: 15000, // EUR 150 / sqm
    sortOrder: 3,
    metadata: { visual: true },
  },
];

async function main() {
  for (const opt of OPTIONS) {
    await prisma.catalogOption.upsert({
      where: { code: opt.code },
      update: opt,
      create: opt,
    });
  }
  console.log(`Seeded ${OPTIONS.length} catalog options.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());

"use client";

import {
  DIMENSION_LIMITS,
  optionAmountCents,
  type Catalog,
  type CatalogOption,
  type PergolaConfig,
} from "@pergola/shared";
import { useConfig } from "@/lib/store";
import { Slider } from "@/components/ui/Slider";
import { OptionGroup, type Choice } from "@/components/ui/OptionGroup";
import { SwatchGroup } from "@/components/ui/SwatchGroup";
import { Toggle } from "@/components/ui/Toggle";

const meters = (mm: number) => `${(mm / 1000).toFixed(2)} m`;

function byCategory(catalog: Catalog, category: CatalogOption["category"]) {
  return catalog.options.filter((o) => o.category === category);
}

/** Marginal price hint for a choice under the current config. */
function toChoice(o: CatalogOption, config: PergolaConfig): Choice {
  return {
    code: o.code,
    name: o.name,
    description: o.description,
    deltaCents: optionAmountCents(o, config),
    swatchHex: o.swatchHex,
  };
}

export function Controls({ catalog }: { catalog: Catalog }) {
  const config = useConfig((s) => s.config);
  const {
    setDimensions,
    setLouverStyle,
    setLouverOrientation,
    setFinish,
    setMounting,
    toggleAddOn,
  } = useConfig();

  const louvers = byCategory(catalog, "louver");
  const finishes = byCategory(catalog, "finish");
  const mountings = byCategory(catalog, "mounting");
  const addons = byCategory(catalog, "addon");

  return (
    <div className="flex flex-col gap-7">
      {/* Dimensions (Slice 1) */}
      <section className="flex flex-col gap-4">
        <h3 className="text-[1.25rem]">Size</h3>
        <Slider
          label="Width"
          min={DIMENSION_LIMITS.widthMm.min}
          max={DIMENSION_LIMITS.widthMm.max}
          step={DIMENSION_LIMITS.widthMm.step}
          value={config.dimensions.widthMm}
          format={meters}
          onChange={(v) => setDimensions({ widthMm: v })}
        />
        <Slider
          label="Depth"
          min={DIMENSION_LIMITS.depthMm.min}
          max={DIMENSION_LIMITS.depthMm.max}
          step={DIMENSION_LIMITS.depthMm.step}
          value={config.dimensions.depthMm}
          format={meters}
          onChange={(v) => setDimensions({ depthMm: v })}
        />
        <Slider
          label="Height"
          min={DIMENSION_LIMITS.heightMm.min}
          max={DIMENSION_LIMITS.heightMm.max}
          step={DIMENSION_LIMITS.heightMm.step}
          value={config.dimensions.heightMm}
          format={meters}
          onChange={(v) => setDimensions({ heightMm: v })}
        />
      </section>

      {/* Roof & structure (Slice 2) */}
      <section className="flex flex-col gap-4">
        <h3 className="text-[1.25rem]">Roof &amp; structure</h3>
        {louvers.length > 0 && (
          <OptionGroup
            legend="Louver style"
            currency={catalog.currency}
            choices={louvers.map((o) => toChoice(o, config))}
            value={config.louverStyle}
            onChange={setLouverStyle}
          />
        )}
        <OptionGroup
          legend="Louver orientation"
          currency={catalog.currency}
          choices={[
            { code: "horizontal", name: "Horizontal blades" },
            { code: "vertical", name: "Vertical blades" },
          ]}
          value={config.louverOrientation}
          onChange={(v) =>
            setLouverOrientation(v as PergolaConfig["louverOrientation"])
          }
        />
        {finishes.length > 0 && (
          <SwatchGroup
            legend="Frame finish"
            choices={finishes.map((o) => toChoice(o, config))}
            value={config.frameFinish}
            onChange={setFinish}
          />
        )}
        {mountings.length > 0 && (
          <OptionGroup
            legend="Mounting"
            currency={catalog.currency}
            choices={mountings.map((o) => ({
              ...toChoice(o, config),
              code: o.code.replace(/^mounting-/, ""),
            }))}
            value={config.mounting}
            onChange={(v) => setMounting(v as PergolaConfig["mounting"])}
          />
        )}
      </section>

      {/* Add-ons (Slice 3) */}
      {addons.length > 0 && (
        <section className="flex flex-col gap-3">
          <h3 className="text-[1.25rem]">Add-ons</h3>
          {addons.map((o) => (
            <Toggle
              key={o.code}
              label={o.name}
              description={o.description}
              currency={catalog.currency}
              deltaCents={optionAmountCents(o, config)}
              checked={config.addOns.includes(o.code)}
              onChange={() => toggleAddOn(o.code)}
            />
          ))}
        </section>
      )}
    </div>
  );
}

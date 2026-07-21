"use client";

import type { Choice } from "./OptionGroup";

interface SwatchGroupProps {
  legend: string;
  choices: Choice[];
  value: string;
  onChange: (code: string) => void;
}

/** Radio group of color swatches; each swatch is individually labelled. */
export function SwatchGroup({ legend, choices, value, onChange }: SwatchGroupProps) {
  const active = choices.find((c) => c.code === value);
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-1 text-[0.9375rem] text-stone-700">
        {legend}
        {active && <span className="ml-2 text-stone-500">{active.name}</span>}
      </legend>
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={legend}>
        {choices.map((c) => {
          const selected = c.code === value;
          return (
            <button
              key={c.code}
              type="button"
              role="radio"
              aria-checked={selected}
              aria-label={c.name}
              title={c.name}
              onClick={() => onChange(c.code)}
              className={`h-11 w-11 rounded-full border-2 transition-transform ${
                selected
                  ? "border-clay-500 scale-105"
                  : "border-sand-200 hover:scale-105"
              }`}
              style={{ backgroundColor: c.swatchHex ?? "#ccc" }}
            />
          );
        })}
      </div>
    </fieldset>
  );
}

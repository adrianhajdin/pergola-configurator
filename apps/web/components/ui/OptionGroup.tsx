"use client";

import { formatMoney } from "@pergola/shared";

export interface Choice {
  code: string;
  name: string;
  description?: string | null;
  /** Extra price over the current baseline, in cents (for the "+EUR x" hint). */
  deltaCents?: number;
  swatchHex?: string | null;
}

interface OptionGroupProps {
  legend: string;
  choices: Choice[];
  value: string;
  currency: string;
  onChange: (code: string) => void;
}

/** Accessible radio group rendered as selectable cards. */
export function OptionGroup({
  legend,
  choices,
  value,
  currency,
  onChange,
}: OptionGroupProps) {
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-1 text-[0.9375rem] text-stone-700">{legend}</legend>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {choices.map((c) => {
          const selected = c.code === value;
          return (
            <label
              key={c.code}
              className={`flex cursor-pointer items-start gap-3 rounded-[8px] border p-3 transition-colors ${
                selected
                  ? "border-clay-500 bg-white"
                  : "border-sand-200 bg-white hover:border-stone-500"
              }`}
            >
              <input
                type="radio"
                name={legend}
                value={c.code}
                checked={selected}
                onChange={() => onChange(c.code)}
                className="mt-1 accent-clay-500"
              />
              <span className="flex flex-col">
                <span className="text-[0.9375rem] font-medium text-ink-900">
                  {c.name}
                </span>
                {c.description && (
                  <span className="text-[0.8125rem] text-stone-500">
                    {c.description}
                  </span>
                )}
                {typeof c.deltaCents === "number" && c.deltaCents !== 0 && (
                  <span className="mt-1 text-[0.8125rem] text-clay-600">
                    +{formatMoney(c.deltaCents, currency)}
                  </span>
                )}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

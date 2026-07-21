"use client";

import { formatMoney } from "@pergola/shared";

interface ToggleProps {
  label: string;
  description?: string | null;
  priceHint?: string;
  deltaCents?: number;
  currency: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

/** Checkbox pill for an optional add-on. */
export function Toggle({
  label,
  description,
  deltaCents,
  currency,
  checked,
  onChange,
}: ToggleProps) {
  return (
    <label
      className={`flex cursor-pointer items-start gap-3 rounded-[8px] border p-3 transition-colors ${
        checked ? "border-clay-500 bg-white" : "border-sand-200 bg-white hover:border-stone-500"
      }`}
    >
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-1 accent-clay-500"
      />
      <span className="flex flex-1 flex-col">
        <span className="flex items-center justify-between gap-2">
          <span className="text-[0.9375rem] font-medium text-ink-900">{label}</span>
          {typeof deltaCents === "number" && deltaCents > 0 && (
            <span className="text-[0.8125rem] text-clay-600">
              +{formatMoney(deltaCents, currency)}
            </span>
          )}
        </span>
        {description && (
          <span className="text-[0.8125rem] text-stone-500">{description}</span>
        )}
      </span>
    </label>
  );
}

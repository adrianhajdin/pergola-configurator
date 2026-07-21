"use client";

import { useId } from "react";

interface SliderProps {
  label: string;
  min: number;
  max: number;
  step: number;
  value: number;
  /** Format the readout, e.g. millimetres to metres. */
  format?: (value: number) => string;
  onChange: (value: number) => void;
}

export function Slider({
  label,
  min,
  max,
  step,
  value,
  format = (v) => String(v),
  onChange,
}: SliderProps) {
  const id = useId();
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between">
        <label htmlFor={id} className="text-[0.9375rem] text-stone-700">
          {label}
        </label>
        <span className="font-medium tabular-nums text-ink-900" aria-hidden>
          {format(value)}
        </span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        aria-valuetext={format(value)}
        className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-sand-200 accent-clay-500"
      />
    </div>
  );
}

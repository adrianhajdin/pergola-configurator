"use client";

import { formatMoney, type PriceBreakdown } from "@pergola/shared";

export function PricePanel({ price }: { price: PriceBreakdown }) {
  return (
    <div className="rounded-card border border-sand-200 bg-sand-100 p-5">
      <div className="flex items-baseline justify-between">
        <span className="text-[0.9375rem] text-stone-700">Estimated price</span>
        <span
          className="font-serif text-[1.75rem] text-clay-600 tabular-nums"
          aria-live="polite"
        >
          {formatMoney(price.totalCents, price.currency)}
        </span>
      </div>
      <p className="mt-1 text-[0.8125rem] text-stone-500">
        Roof area {price.areaSqm} m². Indicative; a full quote confirms it.
      </p>
      <dl className="mt-4 flex flex-col gap-1.5 border-t border-sand-200 pt-4">
        {price.lines.map((l) => (
          <div key={l.code} className="flex items-baseline justify-between gap-4">
            <dt className="text-[0.875rem] text-stone-700">
              {l.label}
              {l.detail && (
                <span className="ml-1 text-stone-500">({l.detail})</span>
              )}
            </dt>
            <dd className="text-[0.875rem] tabular-nums text-ink-900">
              {formatMoney(l.amountCents, price.currency)}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

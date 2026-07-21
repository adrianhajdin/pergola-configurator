"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { computePrice } from "@pergola/shared";
import { fetchCatalog } from "@/lib/api";
import { useConfig } from "@/lib/store";
import { PergolaViewer } from "./PergolaViewer";
import { Controls } from "./Controls";
import { PricePanel } from "./PricePanel";
import { QuoteForm } from "./QuoteForm";
import { Button } from "@/components/ui/Button";

export function Configurator() {
  const config = useConfig((s) => s.config);
  const [quoting, setQuoting] = useState(false);

  const {
    data: catalog,
    isLoading,
    isError,
    refetch,
  } = useQuery({ queryKey: ["catalog"], queryFn: fetchCatalog });

  if (isLoading) {
    return <StageMessage>Loading configurator…</StageMessage>;
  }
  if (isError || !catalog) {
    return (
      <StageMessage>
        <p>We couldn&apos;t load the configurator.</p>
        <Button className="mt-4" variant="secondary" onClick={() => refetch()}>
          Try again
        </Button>
      </StageMessage>
    );
  }

  // Live price and frame colour, computed instantly from the shared engine.
  const price = computePrice(config, catalog);
  const frameColor =
    catalog.options.find((o) => o.code === config.frameFinish)?.swatchHex ??
    "#3A3D40";

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.15fr_0.85fr]">
      {/* 3D stage */}
      <div className="sticky top-6 h-[420px] overflow-hidden rounded-card border border-sand-200 bg-white lg:h-[640px]">
        <PergolaViewer frameColor={frameColor} />
        <p className="pointer-events-none absolute bottom-3 left-4 text-[0.8125rem] text-stone-500">
          Drag to rotate · scroll to zoom
        </p>
      </div>

      {/* Controls + price + quote */}
      <div className="flex flex-col gap-6">
        {quoting ? (
          <QuoteForm config={config} price={price} onClose={() => setQuoting(false)} />
        ) : (
          <>
            <Controls catalog={catalog} />
            <div className="sticky bottom-4 flex flex-col gap-3">
              <PricePanel price={price} />
              <Button onClick={() => setQuoting(true)}>Request a quote</Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function StageMessage({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-[420px] items-center justify-center rounded-card border border-sand-200 bg-white text-center text-stone-700">
      <div>{children}</div>
    </div>
  );
}

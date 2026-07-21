import type { Metadata } from "next";
import { Configurator } from "@/components/configurator/Configurator";

export const metadata: Metadata = {
  title: "Configurator",
  description:
    "Set your dimensions, choose louvers, finish and add-ons, watch the 3D model and price update live, then request a quote.",
};

export default function ConfigurePage() {
  return (
    <div className="mx-auto max-w-content px-6 py-8">
      <div className="mb-6">
        <h1 className="text-[2rem]">Design your pergola</h1>
        <p className="mt-1 text-stone-700">
          Adjust the options and watch it update in real time.
        </p>
      </div>
      <Configurator />
    </div>
  );
}

"use client";

import { create } from "zustand";
import {
  DEFAULT_CONFIG,
  type PergolaConfig,
  type Dimensions,
  type LouverOrientation,
  type Mounting,
} from "@pergola/shared";

/**
 * The single client-side config store. The 3D viewer and the price both read
 * from here, so a change flows to both without prop threading or re-render
 * churn (Zustand, per spec 0001).
 */
interface ConfigState {
  config: PergolaConfig;
  setDimensions: (patch: Partial<Dimensions>) => void;
  setLouverStyle: (code: string) => void;
  setLouverOrientation: (o: LouverOrientation) => void;
  setFinish: (code: string) => void;
  setMounting: (m: Mounting) => void;
  toggleAddOn: (code: string) => void;
  reset: () => void;
}

export const useConfig = create<ConfigState>((set) => ({
  config: DEFAULT_CONFIG,
  setDimensions: (patch) =>
    set((s) => ({
      config: { ...s.config, dimensions: { ...s.config.dimensions, ...patch } },
    })),
  setLouverStyle: (code) =>
    set((s) => ({ config: { ...s.config, louverStyle: code } })),
  setLouverOrientation: (o) =>
    set((s) => ({ config: { ...s.config, louverOrientation: o } })),
  setFinish: (code) => set((s) => ({ config: { ...s.config, frameFinish: code } })),
  setMounting: (m) => set((s) => ({ config: { ...s.config, mounting: m } })),
  toggleAddOn: (code) =>
    set((s) => {
      const on = s.config.addOns.includes(code);
      return {
        config: {
          ...s.config,
          addOns: on
            ? s.config.addOns.filter((c) => c !== code)
            : [...s.config.addOns, code],
        },
      };
    }),
  reset: () => set({ config: DEFAULT_CONFIG }),
}));

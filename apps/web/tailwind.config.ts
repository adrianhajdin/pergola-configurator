import type { Config } from "tailwindcss";

/**
 * Tailwind maps to the design tokens defined as CSS variables in globals.css
 * (scope feature 4, "modern architectural / premium" direction). Colors are
 * referenced by semantic token name so the whole app stays on one palette.
 */
const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        sand: {
          50: "var(--sand-50)",
          100: "var(--sand-100)",
          200: "var(--sand-200)",
        },
        stone: {
          500: "var(--stone-500)",
          700: "var(--stone-700)",
        },
        ink: {
          900: "var(--ink-900)",
        },
        clay: {
          500: "var(--clay-500)",
          600: "var(--clay-600)",
        },
      },
      fontFamily: {
        serif: "var(--font-serif)",
        sans: "var(--font-sans)",
      },
      borderRadius: {
        card: "12px",
      },
      maxWidth: {
        content: "1200px",
      },
      boxShadow: {
        soft: "0 1px 2px rgba(35,33,29,0.04), 0 8px 24px rgba(35,33,29,0.06)",
      },
    },
  },
  plugins: [],
};

export default config;

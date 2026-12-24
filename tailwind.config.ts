import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-sans)", "ui-sans-serif", "system-ui", "sans-serif"],
        serif: ["var(--font-serif)", "Georgia", "serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      // color-mix lets opacity modifiers such as bg-accent/15 work with the theme variables.
      colors: {
        bar: "color-mix(in srgb, var(--bar) calc(<alpha-value> * 100%), transparent)",
        canvas: "color-mix(in srgb, var(--canvas) calc(<alpha-value> * 100%), transparent)",
        surface: "color-mix(in srgb, var(--surface) calc(<alpha-value> * 100%), transparent)",
        hover: "color-mix(in srgb, var(--hover) calc(<alpha-value> * 100%), transparent)",
        line: "color-mix(in srgb, var(--line) calc(<alpha-value> * 100%), transparent)",
        ink: "color-mix(in srgb, var(--ink) calc(<alpha-value> * 100%), transparent)",
        heading: "color-mix(in srgb, var(--heading) calc(<alpha-value> * 100%), transparent)",
        muted: "color-mix(in srgb, var(--muted) calc(<alpha-value> * 100%), transparent)",
        accent: "color-mix(in srgb, var(--accent) calc(<alpha-value> * 100%), transparent)",
        "on-accent": "color-mix(in srgb, var(--on-accent) calc(<alpha-value> * 100%), transparent)",
        good: "color-mix(in srgb, var(--good) calc(<alpha-value> * 100%), transparent)",
      },
    },
  },
  plugins: [],
};

export default config;

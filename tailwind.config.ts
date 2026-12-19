import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        canvas: {
          DEFAULT: "#FFF3D4", // Sunlit Kurukshetra Parchment
          subtle: "#FCE8BC",  // Golden Amber Tint
        },
        surface: {
          DEFAULT: "#FFFDF6", // Warm Ivory Paper
          muted: "#FAF0DA",   // Saffron Cream
        },
        border: {
          DEFAULT: "#E0B263", // Temple Gold Border
          focus: "#82180E",
          dark: "#C99746",
        },
        primary: {
          DEFAULT: "#82180E", // Sacred Sindoor Maroon
          hover: "#671109",
          active: "#4E0C06",
          soft: "#FCECE4",
        },
        terracotta: {
          DEFAULT: "#D9821E", // Burnished Saffron Gold
          hover: "#B6680E",
          soft: "#FFF1CC",
        },
        charcoal: {
          900: "#2B130B", // Deep Espresso Ink
          700: "#4A2A1B", // Warm Umber Body
          500: "#6A3F29", // Muted Copper Umber
          300: "#9E7860",
          100: "#FDF3DF",
        },
        success: {
          DEFAULT: "#047857",
          soft: "#D1FAE5",
        },
      },
      fontFamily: {
        sans: ["system-ui", "-apple-system", "BlinkMacSystemFont", "'Segoe UI'", "Roboto", "Helvetica", "Arial", "sans-serif"],
        serif: ["Georgia", "Cambria", "'Times New Roman'", "Times", "serif"],
        mono: ["ui-monospace", "SFMono-Regular", "Menlo", "Monaco", "Consolas", "'Liberation Mono'", "'Courier New'", "monospace"],
      },
      boxShadow: {
        "warm-sm": "0 1px 2px 0 rgba(15, 23, 42, 0.04)",
        "warm-md": "0 4px 12px -2px rgba(15, 23, 42, 0.06)",
        "warm-lg": "0 10px 24px -4px rgba(15, 23, 42, 0.07)",
        "warm-xl": "0 18px 36px -6px rgba(15, 23, 42, 0.08)",
      },
      borderRadius: {
        "tactile": "10px",
      },
    },
  },
  plugins: [],
};

export default config;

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
          DEFAULT: "#F7F8FA", // Bright Daylight Mist
          subtle: "#EFF3F6",  // Cool Architectural Tint
        },
        surface: {
          DEFAULT: "#FFFFFF",
          muted: "#F8FAFC",
        },
        border: {
          DEFAULT: "#DCE3EA",
          focus: "#0F6E6A",
          dark: "#CBD5E1",
        },
        primary: {
          DEFAULT: "#0F6E6A", // Deep Peacock Teal
          hover: "#0B5552",
          active: "#083E3C",
          soft: "#E6F4F3",
        },
        terracotta: {
          DEFAULT: "#D97706", // Burnished Saffron Gold
          hover: "#B45309",
          soft: "#FEF5E4",
        },
        charcoal: {
          900: "#0F172A", // Slate Obsidian
          700: "#334155", // Slate Body
          500: "#64748B", // Muted Slate
          300: "#94A3B8",
          100: "#F1F5F9",
        },
        success: {
          DEFAULT: "#059669",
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

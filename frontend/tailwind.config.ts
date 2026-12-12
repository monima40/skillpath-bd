import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: { DEFAULT: "#4776C8", dark: "#365FA7", soft: "#EAF0F8" },
        navy: "#172B4D",
        accent: { DEFAULT: "#16866B", dark: "#126B57", soft: "#DCEFEA" },
        muted: "#64748B",
        surface: "#F5F7FA",
        border: { DEFAULT: "#DCE3ED", strong: "#C7D0DD" },
        success: { DEFAULT: "#16866B", soft: "#E5F2EF", dark: "#126B57" },
        warning: { DEFAULT: "#D69B38", soft: "#FBF3E4", dark: "#815B1C" },
        error: { DEFAULT: "#D95D5D", soft: "#FBECEC", dark: "#A13C3C" },
        info: { DEFAULT: "#4776C8", soft: "#EAF0F8", dark: "#365FA7" },
        slate: {
          50: "#F8FAFC", 100: "#F1F4F8", 200: "#DCE3ED", 300: "#C7D0DD",
          400: "#94A3B8", 500: "#64748B", 600: "#475569", 700: "#334155",
          800: "#243653", 900: "#172B4D",
        },
      },
      fontFamily: { sans: ["Inter", "Geist Sans", "ui-sans-serif", "system-ui", "Segoe UI", "Roboto", "Noto Sans Bengali", "sans-serif"] },
      boxShadow: { card: "0 1px 2px rgba(23,43,77,.035), 0 3px 10px rgba(23,43,77,.035)" },
    },
  },
  plugins: [],
};
export default config;

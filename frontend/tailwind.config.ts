import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        surface: "#0D0D14",
        panel: "#15121F",
        border: "rgba(255,255,255,0.08)",
        accent: {
          DEFAULT: "#6D28D9",
          light: "#A78BFA",
          dark: "#4C1D95",
        },
        mint: "#1AE5A6",
        ink: {
          DEFAULT: "#F5F3FA",
          muted: "#9A94B0",
        },
        danger: "#E05252",
        success: "#4CAF82",
      },
      fontFamily: {
        display: ["var(--font-space-grotesk)", "sans-serif"],
        body: ["var(--font-inter)", "sans-serif"],
        mono: ["var(--font-jetbrains-mono)", "monospace"],
      },
      borderRadius: {
        xl2: "1.25rem",
      },
    },
  },
  plugins: [],
};

export default config;

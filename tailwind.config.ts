import type { Config } from "tailwindcss";

export default {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#172033",
        muted: "#5B6475",
        paper: "#F3F5F8",
        rule: "#D8DEE8",
        marker: "#FFE45C",
        verified: "#17745A",
        alert: "#B3261E",
      },
      fontFamily: {
        serif: ["Charter", "Iowan Old Style", "Georgia", "serif"],
        sans: ["ui-sans-serif", "system-ui", "-apple-system", "Segoe UI", "Roboto", "sans-serif"],
      },
    },
  },
  plugins: [],
} satisfies Config;

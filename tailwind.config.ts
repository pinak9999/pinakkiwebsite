// tailwind.config.ts
import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
    "./app/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        serif: ["Playfair Display", "serif"],
        sans: ["Inter", "sans-serif"],
      },
      colors: {
        brand: {
          50: "#fdf8f6",
          100: "#fbeee9",
          200: "#f5d7ce",
          300: "#eebcab",
          400: "#df8a73",
          500: "#cb5d43",
          600: "#bd4a31",
          700: "#9d3722",
          800: "#802e1d",
          900: "#68281a",
          gold: "#d4af37", // Elegant gold for premium Sarees and Jewellery styling
        },
      },
    },
  },
  plugins: [],
};

export default config;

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
        // Bảng màu nhận diện thương hiệu Cây cảnh Mộc Viên
        brand: {
          50: "#f2f8f2",
          100: "#e1efe1",
          200: "#c4dfc5",
          300: "#98c79a",
          400: "#67a86b",
          500: "#448c48", // Màu xanh lá tự nhiên
          600: "#2d5a27", // Màu xanh logo Mộc Viên chủ đạo
          700: "#275023",
          800: "#22411f",
          900: "#1d361b",
          950: "#0c1d0b",
        },
        earth: {
          wood: "#8B5A2B",
          sand: "#F5F2EB",
          clay: "#D27D2D",
        }
      },
      fontFamily: {
        sans: ["var(--font-inter)", "sans-serif"],
      },
    },
  },
  plugins: [],
};
export default config;


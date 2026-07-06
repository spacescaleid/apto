import type { Config } from "tailwindcss"

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        pos: {
          // Primary Blue
          "primary-50":  "#EFF6FF",
          "primary-100": "#DBEAFE",
          "primary-600": "#2563EB",
          "primary-700": "#1D4ED8",
          "primary-800": "#1E40AF",
          "primary-900": "#1E3A5F",

          // Neutral
          "gray-50":  "#FAFAF9",
          "gray-100": "#F5F5F4",
          "gray-200": "#E7E5E4",
          "gray-300": "#D6D3D1",
          "gray-400": "#A8A29E",
          "gray-500": "#78716C",
          "gray-700": "#44403C",
          "gray-900": "#1C1917",

          // Green
          "green-50":  "#F0FDF4",
          "green-100": "#DCFCE7",
          "green-600": "#16A34A",
          "green-700": "#15803D",

          // Amber
          "amber-50":  "#FFFBEB",
          "amber-100": "#FEF3C7",
          "amber-500": "#F59E0B",
          "amber-700": "#B45309",

          // Red
          "red-50":  "#FFF1F2",
          "red-100": "#FEE2E2",
          "red-600": "#DC2626",
          "red-700": "#B91C1C",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "sans-serif"],
        mono: ["var(--font-jetbrains)", "monospace"],
      },
      fontSize: {
        "11": ["11px", { lineHeight: "1" }],
        "13": ["13px", { lineHeight: "1.5" }],
      },
      borderRadius: {
        xl: "12px",
        "2xl": "16px",
      },
      spacing: {
        "18": "72px",
        "22": "88px",
      },
      height: {
        touch: "48px",
        "touch-lg": "52px",
        nav: "64px",
      },
      minHeight: {
        touch: "48px",
      },
      minWidth: {
        touch: "48px",
      },
      keyframes: {
        shake: {
          "0%, 100%": { transform: "translateX(0)" },
          "20%": { transform: "translateX(-8px)" },
          "40%": { transform: "translateX(8px)" },
          "60%": { transform: "translateX(-4px)" },
          "80%": { transform: "translateX(4px)" },
        },
        pop: {
          "0%": { transform: "scale(0)" },
          "60%": { transform: "scale(1.2)" },
          "100%": { transform: "scale(1)" },
        },
        "slide-up": {
          "0%": { transform: "translateY(100%)" },
          "100%": { transform: "translateY(0)" },
        },
        "fade-in": {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        shimmer: {
          "0%": { opacity: "0.5" },
          "50%": { opacity: "1" },
          "100%": { opacity: "0.5" },
        },
      },
      animation: {
        shake: "shake 400ms ease-in-out",
        pop: "pop 200ms ease-out",
        "slide-up": "slide-up 250ms ease-out",
        "fade-in": "fade-in 200ms ease-out",
        shimmer: "shimmer 1.5s ease-in-out infinite",
      },
    },
  },
  plugins: [],
}

export default config

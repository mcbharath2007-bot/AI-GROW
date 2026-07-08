/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        base: {
          DEFAULT: "#0B0E14",
          soft: "#12151C",
          panel: "#171B24",
          light: "#F7F7FB",
          "light-panel": "#FFFFFF",
        },
        accent: {
          violet: "#7C5CFC",
          "violet-soft": "#A78BFA",
          teal: "#22D3B8",
          amber: "#F5A524",
          rose: "#F5677B",
        },
      },
      fontFamily: {
        display: ["Sora", "system-ui", "sans-serif"],
        body: ["Inter", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "ui-monospace", "monospace"],
      },
      boxShadow: {
        glass: "0 8px 32px rgba(0, 0, 0, 0.28)",
        glow: "0 0 0 1px rgba(124, 92, 252, 0.25), 0 8px 24px rgba(124, 92, 252, 0.18)",
      },
      backdropBlur: {
        xs: "2px",
      },
      keyframes: {
        "fade-in": {
          "0%": { opacity: 0, transform: "translateY(4px)" },
          "100%": { opacity: 1, transform: "translateY(0)" },
        },
        blink: {
          "0%, 100%": { opacity: 1 },
          "50%": { opacity: 0.2 },
        },
      },
      animation: {
        "fade-in": "fade-in 0.25s ease-out",
        blink: "blink 1.2s infinite",
      },
    },
  },
  plugins: [],
};

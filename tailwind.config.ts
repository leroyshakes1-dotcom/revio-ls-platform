import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Surfaces — Elephant Grey & Dark Charcoal Palette
        surface: {
          base:    "#2E3440",  // Main background
          raised:  "#3B4252",  // Elevated panels
          card:    "#3B4252",  // Card background
          overlay: "#434C5E",  // Modals & drawers
          border:  "#4C566A",  // Borders
          muted:   "#94A3B8",  // Muted text
        },
        // Brand — Revio (Amber-Goldish Orange & Trust Blue)
        revio: {
          orange:  "#EA580C",
          amber:   "#F59E0B",
          gold:    "#D4A63E",
          cta:     "#FF5A36",
          ctaEnd:  "#FF7A18",
          trust:   "#4A6670",
          light:   "#FFF7ED",
        },
        // Brand — L.S Performance (Signature Red, Pure Black & White)
        ls: {
          red:     "#DC2626",
          crimson: "#B91C1C",
          bright:  "#EF4444",
          black:   "#0D1B1E",
          dark:    "#080B0D",
          light:   "#FEF2F2",
        },
        // Condition Badges (Metallic Tiers)
        badge: {
          platinum: "#E8E8E8",
          gold:     "#D4AF37",
          silver:   "#C0C0C0",
        },
      },
      fontFamily: {
        sans:     ["Inter", "system-ui", "sans-serif"],
        display:  ["'Barlow Condensed'", "Syne", "Inter", "sans-serif"],
        mono:     ["'Barlow Condensed'", "monospace"],
      },
      boxShadow: {
        "card":         "0 4px 24px -4px rgba(0,0,0,0.4)",
        "card-hover":   "0 12px 40px -6px rgba(0,0,0,0.5)",
        "glow-orange":  "0 0 35px -5px rgba(234, 88, 12, 0.45)",
        "glow-amber":   "0 0 35px -5px rgba(212, 166, 62, 0.4)",
        "glow-red":     "0 0 35px -5px rgba(220, 38, 38, 0.5)",
        "ambient-glow": "0 0 45px -8px rgba(255, 90, 54, 0.4)",
        "ls-glow":      "0 0 40px -6px rgba(220, 38, 38, 0.6)",
        "platinum":     "0 0 25px -4px rgba(232, 232, 232, 0.35)",
        "gold":         "0 0 25px -4px rgba(212, 175, 55, 0.4)",
        "silver":       "0 0 25px -4px rgba(192, 192, 192, 0.3)",
      },
      backgroundImage: {
        "revio-gradient": "linear-gradient(135deg, #FF5A36 0%, #FF7A18 100%)",
        "revio-amber":    "linear-gradient(135deg, #EA580C 0%, #D4A63E 100%)",
        "ls-gradient":    "linear-gradient(135deg, #DC2626 0%, #EF4444 100%)",
        "platinum-tier":  "linear-gradient(135deg, #E8E8E8 0%, #B8B8B8 50%, #F5F5F5 100%)",
        "gold-tier":      "linear-gradient(135deg, #D4AF37 0%, #F4E5A0 50%, #C59B27 100%)",
        "silver-tier":    "linear-gradient(135deg, #C0C0C0 0%, #8A8A8A 50%, #E0E0E0 100%)",
      },
      animation: {
        "pulse-slow": "pulse 4s cubic-bezier(0.4,0,0.6,1) infinite",
        "float":      "float 6s ease-in-out infinite",
        "sheen":      "sheenSweep 3s ease-in-out infinite",
        "orb-drift":  "orbDrift 60s ease-in-out infinite alternate",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%":      { transform: "translateY(-6px)" },
        },
        sheenSweep: {
          "0%":   { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        orbDrift: {
          "0%":   { transform: "translate(0, 0) scale(1)" },
          "50%":  { transform: "translate(40px, 20px) scale(1.1)" },
          "100%": { transform: "translate(-20px, 30px) scale(0.95)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;

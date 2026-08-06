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
        // Surfaces — Premium Slate Grey System (High Contrast & Ambient Light)
        surface: {
          base:    "#F1F5F9",  // slate-100 page background
          raised:  "#FFFFFF",  // crisp white elevated panels
          card:    "#FFFFFF",  // white card background
          overlay: "#F8FAFC",  // slate-50 modals
          border:  "#E2E8F0",  // slate-200 subtle borders
          muted:   "#94A3B8",  // slate-400 muted text
        },
        // Brand — Revio
        revio: {
          orange:  "#EA580C",
          amber:   "#F97316",
          light:   "#FFF7ED",
        },
        // Brand — L.S Performance
        ls: {
          red:     "#DC2626",
          crimson: "#991B1B",
          light:   "#FEF2F2",
        },
        // Condition badges
        badge: {
          platinum: "#22D3EE",  // cyan-400
          gold:     "#F59E0B",  // amber-400
          silver:   "#94A3B8",  // slate-400
        },
      },
      fontFamily: {
        sans:     ["Inter", "system-ui", "sans-serif"],
        display:  ["Syne", "Inter", "system-ui", "sans-serif"],
      },
      boxShadow: {
        "card":         "0 4px 24px -4px rgba(0,0,0,0.4)",
        "card-hover":   "0 12px 40px -6px rgba(0,0,0,0.5)",
        "glow-orange":  "0 0 40px -8px rgba(234, 88, 12, 0.45)",
        "glow-red":     "0 0 40px -8px rgba(220, 38, 38, 0.45)",
        "glow-cyan":    "0 0 40px -8px rgba(34, 211, 238, 0.35)",
        "glow-gold":    "0 0 40px -8px rgba(245, 158, 11, 0.35)",
        "inner-dark":   "inset 0 1px 0 rgba(255,255,255,0.05)",
      },
      backgroundImage: {
        "revio-gradient": "linear-gradient(135deg, #EA580C 0%, #F97316 100%)",
        "ls-gradient":    "linear-gradient(135deg, #DC2626 0%, #EF4444 100%)",
        "surface-gradient": "linear-gradient(180deg, #0D1425 0%, #020817 100%)",
        "card-shine":     "linear-gradient(135deg, rgba(255,255,255,0.04) 0%, rgba(255,255,255,0) 100%)",
      },
      borderColor: {
        DEFAULT: "#1E2D45",
      },
      animation: {
        "pulse-slow": "pulse 4s cubic-bezier(0.4,0,0.6,1) infinite",
        "float":      "float 6s ease-in-out infinite",
        "glow-pulse": "glowPulse 3s ease-in-out infinite",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%":      { transform: "translateY(-8px)" },
        },
        glowPulse: {
          "0%, 100%": { opacity: "0.5" },
          "50%":      { opacity: "1" },
        },
      },
    },
  },
  plugins: [],
};

export default config;

import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./hooks/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: "#070414",
        night: "#120828",
        electric: "#4f9dff",
        cyan: "#38f7ff",
        magenta: "#ff47e6",
        violet: "#7c3aed",
        gold: "#ffc857",
      },
      boxShadow: {
        neon: "0 0 20px rgba(56, 247, 255, 0.35), 0 0 45px rgba(255, 71, 230, 0.2)",
        tile: "0 0 16px rgba(79, 157, 255, 0.35)",
      },
      backgroundImage: {
        hero:
          "radial-gradient(circle at top, rgba(79,157,255,0.22), transparent 28%), radial-gradient(circle at 80% 20%, rgba(255,71,230,0.18), transparent 25%), linear-gradient(135deg, #05030f 0%, #120828 45%, #070414 100%)",
      },
      keyframes: {
        pulseGlow: {
          "0%, 100%": { boxShadow: "0 0 12px rgba(56, 247, 255, 0.25)" },
          "50%": { boxShadow: "0 0 24px rgba(255, 71, 230, 0.38)" },
        },
        flipIn: {
          "0%": { transform: "rotateX(90deg)", opacity: "0.1" },
          "100%": { transform: "rotateX(0deg)", opacity: "1" },
        },
        sweep: {
          "0%": { backgroundPosition: "0% 50%" },
          "100%": { backgroundPosition: "100% 50%" },
        },
      },
      animation: {
        pulseGlow: "pulseGlow 2.2s ease-in-out infinite",
        flipIn: "flipIn 0.55s ease-out both",
        sweep: "sweep 10s linear infinite alternate",
      },
    },
  },
  plugins: [],
};

export default config;

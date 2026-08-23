/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["'Plus Jakarta Sans'", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: 0 },
          "100%": { opacity: 1 },
        },
        fadeUp: {
          "0%": { opacity: 0, transform: "translateY(12px)" },
          "100%": { opacity: 1, transform: "translateY(0)" },
        },
        scaleIn: {
          "0%": { opacity: 0, transform: "scale(0.96)" },
          "100%": { opacity: 1, transform: "scale(1)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
      animation: {
        "fade-in": "fadeIn 0.4s ease-out both",
        "fade-up": "fadeUp 0.5s cubic-bezier(0.22, 1, 0.36, 1) both",
        "scale-in": "scaleIn 0.3s cubic-bezier(0.22, 1, 0.36, 1) both",
        shimmer: "shimmer 2s linear infinite",
      },
      boxShadow: {
        soft: "0 2px 10px -2px rgb(15 23 42 / 0.06), 0 1px 2px -1px rgb(15 23 42 / 0.04)",
        card: "0 4px 24px -6px rgb(15 23 42 / 0.10), 0 2px 8px -4px rgb(15 23 42 / 0.06)",
        lift: "0 16px 40px -12px rgb(15 23 42 / 0.18)",
        glow: "0 0 0 1px rgb(99 102 241 / 0.15), 0 8px 30px -8px rgb(99 102 241 / 0.35)",
      },
    },
  },
  plugins: [require("daisyui")],
  daisyui: {
    themes: [
      {
        talkly: {
          primary: "#6D5DF6",
          "primary-content": "#ffffff",
          secondary: "#14B8A6",
          "secondary-content": "#ffffff",
          accent: "#F59E0B",
          "accent-content": "#1F1300",
          neutral: "#1E1B3A",
          "neutral-content": "#ffffff",
          "base-100": "#ffffff",
          "base-200": "#F6F5FC",
          "base-300": "#ECEAF9",
          "base-content": "#1E1B3A",
          info: "#3ABFF8",
          success: "#16A34A",
          warning: "#F59E0B",
          error: "#EF4444",

          "--rounded-box": "1.25rem",
          "--rounded-btn": "0.75rem",
          "--rounded-badge": "999px",
          "--animation-btn": "0.2s",
          "--animation-input": "0.2s",
          "--btn-focus-scale": "0.98",
          "--border-btn": "1px",
          "--tab-border": "1px",
          "--tab-radius": "0.75rem",
        },
      },
      {
        talklyDark: {
          primary: "#8B7CFA",
          "primary-content": "#0F0B2E",
          secondary: "#2DD4BF",
          "secondary-content": "#04211D",
          accent: "#FBBF24",
          "accent-content": "#231800",
          neutral: "#0B0A18",
          "neutral-content": "#E7E5F5",
          "base-100": "#0F0D1F",
          "base-200": "#161329",
          "base-300": "#1F1B38",
          "base-content": "#E7E5F5",
          info: "#38BDF8",
          success: "#34D399",
          warning: "#FBBF24",
          error: "#F87171",

          "--rounded-box": "1.25rem",
          "--rounded-btn": "0.75rem",
          "--rounded-badge": "999px",
          "--animation-btn": "0.2s",
          "--animation-input": "0.2s",
          "--btn-focus-scale": "0.98",
          "--border-btn": "1px",
          "--tab-border": "1px",
          "--tab-radius": "0.75rem",
        },
      },
    ],
    darkTheme: "talklyDark",
  },
};

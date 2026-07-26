import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: "#10131A",
        paper: "#EEF1F6",
        surface: "#FFFFFF",
        line: "#DADFE8",
        accent: {
          DEFAULT: "#3457D5",
          soft: "#E9EDFB",
        },
        sales: {
          DEFAULT: "#C9852B",
          soft: "#FBF0DE",
        },
        support: {
          DEFAULT: "#2FA37D",
          soft: "#E3F6EF",
        },
        general: {
          DEFAULT: "#6B7280",
          soft: "#EEF0F2",
        },
        urgent: {
          DEFAULT: "#D14343",
          soft: "#FBE7E7",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "sans-serif"],
        body: ["var(--font-body)", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      boxShadow: {
        card: "0 1px 2px rgba(16,19,26,0.04), 0 1px 12px rgba(16,19,26,0.05)",
      },
    },
  },
  plugins: [],
};

export default config;

/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: "#fafaf9",
        surface: "#ffffff",
        ink: "#0f172a",
        muted: "#64748b",
        line: "#e5e7eb",
        brand: { DEFAULT: "#111827", soft: "#1f2937" },
        accent: "#10b981",
      },
      fontFamily: {
        sans: [
          "Inter",
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "sans-serif",
        ],
      },
      boxShadow: {
        card: "0 1px 2px rgba(15, 23, 42, 0.04), 0 1px 3px rgba(15, 23, 42, 0.06)",
      },
      borderRadius: { xl2: "1rem" },
    },
  },
  plugins: [],
};

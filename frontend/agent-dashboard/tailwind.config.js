export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ["'Space Grotesk'", "sans-serif"],
        body: ["'Plus Jakarta Sans'", "sans-serif"]
      },
      colors: {
        ink: "#0b0f1a",
        slate: "#e5e7eb",
        glow: "#36d399",
        ember: "#f97316",
        steel: "#111827"
      }
    }
  },
  plugins: []
};

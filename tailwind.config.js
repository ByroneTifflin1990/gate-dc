import typography from "@tailwindcss/typography";
/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: { DEFAULT: "#13233A", 2: "#1C3150", 3: "#2A4264" },
        gold: { DEFAULT: "#C9A23F", deep: "#9C7A22", soft: "#EBDDB2" },
        sea: { DEFAULT: "#1F6F6B", soft: "#D6E8E6" },
        mist: "#F2F4F3",
        text: "#1A2230",
        muted: "#5A6573",
        line: "#D9DEDC",
      },
      fontFamily: {
        display: ['"Young Serif"', "Georgia", "serif"],
        sans: ['"Albert Sans"', "system-ui", "sans-serif"],
      },
      maxWidth: { prose: "68ch" },
      borderRadius: { arch: "999px 999px 0 0" },
    },
  },
  plugins: [typography],
};

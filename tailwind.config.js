import typography from "@tailwindcss/typography";
/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Taken from the Gate DC brand: open water, a silver podium, one clear blue.
        paper: "#F4F6F5",
        ink: { DEFAULT: "#0C1A24", 2: "#1B2C38" },
        blue: { DEFAULT: "#2B3BD8", deep: "#1F2BA8", soft: "#E4E7FD", light: "#9AA4FF" },
        sea: { DEFAULT: "#1E6B5C", glass: "#CFE5DD", soft: "#E6F2EE" },
        text: "#0C1A24",
        muted: "#55626C",
        line: "#D6DDDA",
      },
      fontFamily: {
        display: ['"Bricolage Grotesque Variable"', "system-ui", "sans-serif"],
        sans: ['"Bricolage Grotesque Variable"', "system-ui", "sans-serif"],
        read: ['"Newsreader"', "Georgia", "serif"],
      },
      maxWidth: { prose: "66ch" },
      letterSpacing: { brand: "0.32em" },
    },
  },
  plugins: [typography],
};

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
        // Area colours: prayer, Sunday School / welcome, community / events.
        hibiscus: { DEFAULT: "#C8325F", deep: "#A3204C", soft: "#FCE3EC" },
        sun: { DEFAULT: "#FFB81C", deep: "#7A4E00", soft: "#FFF1CC" },
        lagoon: { DEFAULT: "#0E9F94", deep: "#08665F", soft: "#D6F2EE" },
        text: "#0C1A24",
        muted: "#55626C",
        line: "#D6DDDA",
      },
      fontFamily: {
        display: ['"Montserrat Variable"', "Montserrat", "system-ui", "sans-serif"],
        sans: ["Roboto", "system-ui", "sans-serif"],
        read: ['"Newsreader"', "Georgia", "serif"],
      },
      maxWidth: { prose: "66ch", site: "1240px" },
      borderRadius: { ctl: "10px", card: "16px", media: "20px" },
      boxShadow: {
        lift: "0 1px 2px rgba(12,26,36,.06), 0 8px 24px -12px rgba(12,26,36,.18)",
        bar: "0 1px 0 rgba(12,26,36,.08), 0 6px 20px -14px rgba(12,26,36,.35)",
      },
      letterSpacing: { brand: "0.32em" },
    },
  },
  plugins: [typography],
};

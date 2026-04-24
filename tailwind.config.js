/** @type {import("tailwindcss").Config} */
export default {
  darkMode: "class",
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        beige: {
          bg: "#DED4C6",
          card: "#F7F5F2",
        },
      },
    },
  },
  plugins: [],
}

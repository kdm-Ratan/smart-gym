/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'gym-gold': '#FFD700', // Metallic Gold sheen
        'gym-dark': '#0B0B0B',  // A deep, rich, low-light black
        'gym-zinc': '#1A1A1A',  // A dark grey for secondary sections
      },
    },
  },
  plugins: [],
}
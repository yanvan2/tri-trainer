/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: '#000000', // Pure Black
        surface: '#111111', // Dark Gray
        primary: '#39FF14', // Neon Green
        secondary: '#00FFFF', // Electric Blue
        accent: '#FF00FF', // Magenta
        text: '#f8fafc', // Slate 50
        muted: '#94a3b8', // Slate 400
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}

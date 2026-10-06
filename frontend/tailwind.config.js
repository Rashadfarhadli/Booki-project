/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#000000',
        cream: '#ffffff',
        mono: '#000000',
        gray: '#808080'
      },
      fontFamily: {
        sans: ['Roboto Condensed', 'Arial', 'sans-serif'],
        display: ['Roboto Condensed', 'Arial', 'sans-serif']
      }
    }
  },
  plugins: []
};

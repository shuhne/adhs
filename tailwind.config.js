/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['Inter', 'sans-serif'], display: ['Plus Jakarta Sans', 'sans-serif'] },
      colors: {
        brand: {
          50: '#f4f8fa', 100: '#e8f0f5', 200: '#cadedb', 300: '#a1c2cf', 400: '#6f9ebe',
          500: '#487da8', 600: '#38638b', 700: '#2f5172', 800: '#29435d', 900: '#24394f', 950: '#152230',
        },
      },
    },
  },
  plugins: [],
};


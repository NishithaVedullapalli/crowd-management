/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        river: '#0F4C5C',
        saffron: '#F58220',
        mist: '#F0F7F9',
      },
    },
  },
  plugins: [],
};
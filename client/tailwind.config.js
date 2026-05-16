/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui']
      },
      boxShadow: {
        glow: '0 0 40px rgba(34, 211, 238, 0.25)',
        purpleGlow: '0 0 45px rgba(168, 85, 247, 0.25)'
      }
    },
  },
  plugins: [],
};

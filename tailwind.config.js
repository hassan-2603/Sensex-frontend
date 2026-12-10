/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        terminal: {
          bg: '#0b0f17',
          panel: '#111827',
          card: '#151e2e',
          border: '#1f2937',
          accent: '#3b82f6',
        },
      },
    },
  },
  plugins: [],
};

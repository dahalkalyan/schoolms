/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        ink: {
          50:  '#f0f2f8',
          100: '#dde2f0',
          200: '#b8c2df',
          300: '#8897c9',
          400: '#5b6eb3',
          500: '#3b4e9e',
          600: '#2c3c85',
          700: '#1e2d6b',
          800: '#141f4f',
          900: '#0b1230',
        },
        amber: {
          400: '#fbbf24',
          500: '#f59e0b',
          600: '#d97706',
        },
      },
      fontFamily: {
        display: ['var(--font-syne)', 'sans-serif'],
        body:    ['var(--font-dm-sans)', 'sans-serif'],
        mono:    ['var(--font-dm-mono)', 'monospace'],
      },
      boxShadow: {
        card:  '0 2px 8px rgba(11,18,48,0.08), 0 0 0 1px rgba(11,18,48,0.05)',
        pop:   '0 8px 30px rgba(11,18,48,0.14)',
        inner: 'inset 0 1px 3px rgba(11,18,48,0.08)',
      },
    },
  },
  plugins: [],
};

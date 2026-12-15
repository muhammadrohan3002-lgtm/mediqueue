/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      colors: {
        brand: {
          50: '#effcf9',
          100: '#cbf7ec',
          200: '#97eedb',
          300: '#5bdec6',
          400: '#2ac5ad',
          500: '#10a994',
          600: '#0a8778',
          700: '#0d6c61',
          800: '#10564f',
          900: '#124742',
        },
      },
    },
  },
  plugins: [],
};

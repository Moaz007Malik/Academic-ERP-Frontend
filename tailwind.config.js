/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#fff7ed',
          100: '#ffedd5',
          200: '#fed7aa',
          300: '#fdba74',
          400: '#fb923c',
          500: '#f97316',
          600: '#ea580c',
          700: '#c2410c',
          800: '#9a3412',
          900: '#7c2d12',
        },
      },
      boxShadow: {
        soft: '0 2px 15px -3px rgba(234, 88, 12, 0.08), 0 6px 12px -4px rgba(234, 88, 12, 0.05)',
        glow: '0 0 0 3px rgba(249, 115, 22, 0.18)',
      },
      backgroundImage: {
        'brand-gradient': 'linear-gradient(135deg, #ea580c 0%, #dc2626 100%)',
      },
    },
  },
  plugins: [],
};

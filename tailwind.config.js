/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Mona Sans"', '"Mona Fallback"', 'system-ui', 'sans-serif'],
      },
      colors: {
        ink: '#06293F',
        slate: '#4A6374',
        chalk: '#EFF3F5',
        line: '#D5DEE3',
        prussian: '#002F4B',
        ultramarine: '#2743E3',
        cinnabar: '#D93A26',
        malachite: '#0B7D55',
        orpiment: '#F6B01E',
        madder: '#CF2F6E',
      },
      screens: {
        wide: '900px',
      },
    },
  },
  plugins: [],
};

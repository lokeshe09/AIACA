/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Mona Sans"', '"Mona Fallback"', 'system-ui', 'sans-serif'],
      },
      colors: {
        ink: '#000000',
        slate: '#5C5C5C',
        chalk: '#F4F4F4',
        line: '#DCDCDC',
        orpiment: '#F6B01E',
      },
      screens: {
        wide: '900px',
      },
    },
  },
  plugins: [],
};

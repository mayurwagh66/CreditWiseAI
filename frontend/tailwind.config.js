/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', '"Inter"', 'system-ui', 'sans-serif'],
      },
      colors: {
        navy: {
          950: '#020817',
          900: '#070f28',
          850: '#0d1333',
          800: '#131b46',
          700: '#1d2963',
        },
        cyanbrand: {
          400: '#22e6ea',
          500: '#00d9e0',
          600: '#00b4c4',
        },
        iris: {
          500: '#6366f1',
          600: '#5a55e8',
          700: '#4e46d6',
        },
      },
      boxShadow: {
        soft: '0 8px 30px rgba(15, 23, 66, 0.06)',
        card: '0 4px 20px rgba(19, 27, 70, 0.045)',
        glow: '0 0 40px rgba(0, 229, 229, 0.25)',
      },
    },
  },
  plugins: [],
};

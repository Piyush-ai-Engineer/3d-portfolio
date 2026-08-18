/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        background: {
          dark: '#0C0C0C',
          light: '#F8FAFC',
          cardDark: '#141414',
          cardLight: '#FFFFFF',
        },
        text: {
          primaryDark: '#D7E2EA',
          secondaryDark: '#8E9CA8',
          primaryLight: '#0F172A',
          secondaryLight: '#475569',
        },
        accent: {
          purple: '#B600A8',
          violet: '#7621B0',
          orange: '#BE4C00',
          cyan: '#38bdf8',
        }
      },
      fontFamily: {
        sans: ['Kanit', 'sans-serif'],
      },
      letterSpacing: {
        widest: '.2em',
        tightest: '-.04em',
      },
      animation: {
        'spin-slow': 'spin 20s linear infinite',
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'float': 'float 6s ease-in-out infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-12px)' },
        }
      }
    },
  },
  plugins: [],
}

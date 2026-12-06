
/** @type {import('tailwindcss').Config} */
export default ({
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#1E3A8A', // Adjust to match your app
        secondary: '#3B82F6',
        accent: '#10B981',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
      animation: {
        blob: 'blob 8s infinite',
        'text-glitch': 'textGlitch 4s infinite',
        'glitch-2': 'glitch2 4s infinite',
        wave: 'wave 12s infinite alternate',
        animation: {
          "pulse-slow": "pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
          "fade-in": "fadeIn 1s ease-out forwards",
        }
      },
      keyframes: {
        blob: {
          '0%': { transform: 'translate(0px, 0px) scale(1)' },
          '33%': { transform: 'translate(40px, -60px) scale(1.15)' },
          '66%': { transform: 'translate(-30px, 30px) scale(0.9)' },
          '100%': { transform: 'translate(0px, 0px) scale(1)' },
        },
        textGlitch: {
          '0%, 100%': { transform: 'translate(0)' },
          '20%': { transform: 'translate(-3px, 3px)' },
          '40%': { transform: 'translate(3px, -3px)' },
          '60%': { transform: 'translate(-2px, 2px)' },
          '80%': { transform: 'translate(2px, -2px)' },
        },
        glitch2: {
          '0%, 100%': { transform: 'translate(0)' },
          '25%': { transform: 'translate(4px, -4px)' },
          '50%': { transform: 'translate(-4px, 4px)' },
          '75%': { transform: 'translate(3px, -3px)' },
        },
        wave: {
          '0%': { d: 'M0,0 C360,90 780,130 1440,50 V140 H0 Z' },
          '50%': { d: 'M0,20 C400,110 820,90 1440,70 V140 H0 Z' },
          '100%': { d: 'M0,10 C320,70 760,120 1440,30 V140 H0 Z' },
        },
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
      },
    },
  },
  plugins: [],
})
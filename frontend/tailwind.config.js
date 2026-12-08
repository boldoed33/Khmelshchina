/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        nv: {
          green: '#76B900',
          greenHover: '#8AD400',
          dark: '#0B0B0B',
          card: '#141414',
          border: '#262626',
          muted: '#FFFFFF'
        },
        gray: {
          300: '#FFFFFF',
          400: '#FFFFFF',
          500: '#F3F4F6',
          600: '#E5E7EB',
        }
      },
      fontFamily: {
        sans: ['Manrope', 'system-ui', 'sans-serif'],
        mono: ['Manrope', 'system-ui', 'sans-serif'],
        display: ['Unbounded', 'Manrope', 'sans-serif'],
      },
      boxShadow: {
        'nv-glow': '0 0 20px rgba(118, 185, 0, 0.35)',
        'nv-glow-strong': '0 0 35px rgba(118, 185, 0, 0.6)',
      }
    },
  },
  plugins: [],
}

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Bangers"', '"Anton"', 'Impact', 'sans-serif'],
        ui: ['"Outfit"', '"Inter"', 'system-ui', 'sans-serif'],
      },
      animation: {
        'pop-in': 'popIn 0.25s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards',
        'shake-sm': 'shakeSm 0.18s linear infinite',
      },
      keyframes: {
        popIn: {
          '0%': { transform: 'scale(0.35) rotate(-8deg)', opacity: '0' },
          '60%': { transform: 'scale(1.12) rotate(3deg)', opacity: '1' },
          '100%': { transform: 'scale(1) rotate(-2deg)', opacity: '1' },
        },
        shakeSm: {
          '0%, 100%': { transform: 'translate(0, 0)' },
          '25%': { transform: 'translate(-2px, 1px)' },
          '75%': { transform: 'translate(2px, -1px)' },
        },
      },
    },
  },
  plugins: [],
};

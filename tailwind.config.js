/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          blue: '#2874F0',
          'blue-dark': '#1B5BC7',
          'blue-deep': '#164AA8',
          amber: '#FFC200',
          'amber-dark': '#E6AE00',
          bg: '#F1F3F6',
          footer: '#172337',
          'footer-deep': '#111A2B',
          green: '#388E3C',
          orange: '#FB641B',
        },
      },
      fontFamily: {
        display: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 3px rgba(23, 35, 55, 0.08), 0 1px 2px rgba(23, 35, 55, 0.04)',
        'card-hover': '0 10px 25px -5px rgba(23, 35, 55, 0.12), 0 4px 10px -4px rgba(40, 116, 240, 0.10)',
        header: '0 2px 8px rgba(23, 35, 55, 0.12)',
        float: '0 12px 32px rgba(40, 116, 240, 0.35)',
      },
      keyframes: {
        'pulse-ring': {
          '0%': { transform: 'scale(1)', opacity: '0.65' },
          '70%': { transform: 'scale(1.38)', opacity: '0' },
          '100%': { transform: 'scale(1.38)', opacity: '0' },
        },
        'slide-up': {
          '0%': { transform: 'translateY(24px) scale(0.97)', opacity: '0' },
          '100%': { transform: 'translateY(0) scale(1)', opacity: '1' },
        },
        'slide-in-right': {
          '0%': { transform: 'translateX(100%)' },
          '100%': { transform: 'translateX(0)' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'toast-in': {
          '0%': { transform: 'translateY(16px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-4px)' },
        },
      },
      animation: {
        'pulse-ring': 'pulse-ring 2.2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'slide-up': 'slide-up 0.25s ease-out forwards',
        'slide-in-right': 'slide-in-right 0.28s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'fade-in': 'fade-in 0.2s ease-out forwards',
        'toast-in': 'toast-in 0.25s ease-out forwards',
        float: 'float 3.2s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};

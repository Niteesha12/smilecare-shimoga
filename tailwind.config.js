/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#060B1A',
          900: '#0A1128',
          800: '#111B3A',
          700: '#19264E',
        },
        aqua: {
          DEFAULT: '#14E0C3',
          400: '#2AF0D4',
          500: '#14E0C3',
          600: '#0BB8A0',
        },
        electric: {
          DEFAULT: '#3B82F6',
          400: '#60A5FA',
          500: '#3B82F6',
          600: '#2563EB',
        },
        gold: {
          DEFAULT: '#F5C26B',
          400: '#F8D18A',
          500: '#F5C26B',
          600: '#D99E3E',
        },
      },
      fontFamily: {
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', '"Noto Sans Kannada"', 'system-ui', 'sans-serif'],
        sora: ['"Sora"', '"Noto Sans Kannada"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        glass: '0 8px 32px rgba(5, 10, 28, 0.35)',
        'glass-light': '0 12px 36px rgba(10, 17, 40, 0.08)',
        'glow-aqua': '0 0 28px rgba(20, 224, 195, 0.35)',
        'glow-blue': '0 0 28px rgba(59, 130, 246, 0.35)',
        'glow-gold': '0 0 24px rgba(245, 194, 107, 0.32)',
      },
      animation: {
        'mesh-slow': 'meshFloat 16s ease-in-out infinite alternate',
        marquee: 'marquee 32s linear infinite',
        shimmer: 'shimmer 3.5s linear infinite',
        float: 'floatY 5s ease-in-out infinite',
      },
      keyframes: {
        meshFloat: {
          '0%': { transform: 'translate3d(0, 0, 0) scale(1)' },
          '100%': { transform: 'translate3d(3%, -4%, 0) scale(1.08)' },
        },
        marquee: {
          '0%': { transform: 'translateX(0%)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '200% center' },
          '100%': { backgroundPosition: '-200% center' },
        },
        floatY: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-14px)' },
        },
      },
    },
  },
  plugins: [],
};

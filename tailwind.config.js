/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          950: '#080B10',
          900: '#10151D',
          800: '#151C26',
          700: '#1C2632',
        },
        lime: {
          DEFAULT: '#B7F34A',
          soft: '#D3F98B',
          dim: '#7FA832',
        },
        violetGlow: {
          DEFAULT: '#A78BFA',
          soft: '#C7B6FF',
        },
        success: '#22C55E',
        danger: '#EF4444',
        warning: '#F59E0B',
        body: '#F8FAFC',
        muted: '#94A3B8',
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['Outfit', 'Inter', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'monospace'],
      },
      borderRadius: {
        '4xl': '2rem',
      },
      boxShadow: {
        glow: '0 0 0 1px rgba(183,243,74,0.18), 0 12px 40px -18px rgba(183,243,74,0.35)',
        violet: '0 0 0 1px rgba(167,139,250,0.2), 0 12px 40px -18px rgba(167,139,250,0.45)',
        card: '0 18px 50px -30px rgba(0,0,0,0.9)',
      },
      keyframes: {
        livePulse: {
          '0%,100%': { opacity: '1', transform: 'scale(1)' },
          '50%': { opacity: '0.45', transform: 'scale(0.86)' },
        },
        shimmer: {
          '100%': { transform: 'translateX(100%)' },
        },
        rise: {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        floatSlow: {
          '0%,100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-6px)' },
        },
      },
      animation: {
        'live-pulse': 'livePulse 1.4s ease-in-out infinite',
        shimmer: 'shimmer 1.6s infinite',
        rise: 'rise 0.35s ease-out both',
        'float-slow': 'floatSlow 6s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};

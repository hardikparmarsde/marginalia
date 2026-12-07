import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        bg: {
          DEFAULT: '#0b0a10',
          elevated: '#0e0d14',
          sunken: '#08070c',
        },
        edge: {
          DEFAULT: '#1f1f23',
          muted: '#2a2a2f',
        },
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'ui-monospace', 'monospace'],
        serif: ['var(--font-serif)', 'Georgia', 'serif'],
      },
      fontSize: {
        '2xs': '10px',
      },
      boxShadow: {
        glow: '0 0 60px -20px rgba(139,92,246,0.4)',
        'slash-menu': '0 20px 50px -10px rgba(0,0,0,0.6), 0 0 0 1px rgba(139,92,246,0.15)',
      },
      animation: {
        'blink': 'blink 1s infinite',
        'cursor-float': 'cursor-float 7s ease-in-out infinite',
      },
      keyframes: {
        blink: {
          '0%, 50%': { opacity: '1' },
          '51%, 100%': { opacity: '0' },
        },
        'cursor-float': {
          '0%, 100%': { transform: 'translate(0,0)' },
          '25%': { transform: 'translate(14px, -6px)' },
          '50%': { transform: 'translate(28px, 2px)' },
          '75%': { transform: 'translate(10px, 10px)' },
        },
      },
    },
  },
  plugins: [require('@tailwindcss/typography')],
};

export default config;

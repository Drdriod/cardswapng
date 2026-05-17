/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ['var(--font-clash)', 'sans-serif'],
        body: ['var(--font-satoshi)', 'sans-serif'],
        mono: ['var(--font-jetbrains)', 'monospace'],
      },
      colors: {
        bg: '#080c0a',
        surface: '#0f1612',
        card: '#141f18',
        border: '#1c2e22',
        accent: {
          DEFAULT: '#00e87a',
          dim: '#00b85f',
          glow: 'rgba(0,232,122,0.12)',
        },
        gold: {
          DEFAULT: '#f0c040',
          dim: '#c49a20',
          glow: 'rgba(240,192,64,0.12)',
        },
        danger: '#ff4444',
        warn: '#ff9f43',
        info: '#54a0ff',
        text: {
          DEFAULT: '#e2ede8',
          muted: '#5a7a68',
          subtle: '#3a5444',
        },
      },
      backgroundImage: {
        'mesh-green': 'radial-gradient(ellipse at 20% 50%, rgba(0,232,122,0.08) 0%, transparent 60%), radial-gradient(ellipse at 80% 20%, rgba(0,185,95,0.05) 0%, transparent 50%)',
        'mesh-gold': 'radial-gradient(ellipse at 80% 50%, rgba(240,192,64,0.08) 0%, transparent 60%)',
        'noise': "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='0.03'/%3E%3C/svg%3E\")",
      },
      animation: {
        'fade-up': 'fadeUp 0.5s ease forwards',
        'fade-in': 'fadeIn 0.3s ease forwards',
        'pulse-slow': 'pulse 3s ease-in-out infinite',
        'spin-slow': 'spin 8s linear infinite',
        'glow': 'glow 2s ease-in-out infinite',
        'slide-in': 'slideIn 0.4s ease forwards',
      },
      keyframes: {
        fadeUp: { from: { opacity: 0, transform: 'translateY(20px)' }, to: { opacity: 1, transform: 'translateY(0)' } },
        fadeIn: { from: { opacity: 0 }, to: { opacity: 1 } },
        glow: { '0%,100%': { boxShadow: '0 0 20px rgba(0,232,122,0.2)' }, '50%': { boxShadow: '0 0 40px rgba(0,232,122,0.4)' } },
        slideIn: { from: { opacity: 0, transform: 'translateX(-16px)' }, to: { opacity: 1, transform: 'translateX(0)' } },
      },
      borderRadius: {
        xl: '16px',
        '2xl': '20px',
        '3xl': '28px',
      },
    },
  },
  plugins: [],
}

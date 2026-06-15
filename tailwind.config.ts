import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  // No darkMode config — we handle it via CSS :root.dark / html.dark classes
  theme: {
    extend: {
      colors: {
        // Map CSS vars → Tailwind tokens
        'bg-base':      'var(--bg-base)',
        'bg-elevated':  'var(--bg-elevated)',
        'bg-overlay':   'var(--bg-overlay)',
        'text-primary': 'var(--text-primary)',
        'text-muted':   'var(--text-muted)',
        'primary':      'var(--primary)',
        'primary-lt':   'var(--primary-light)',
        'accent':       'var(--accent)',
        'border-line':  'var(--card-border)',
      },
      fontFamily: {
        display: ['Space Grotesk', 'system-ui', 'sans-serif'],
        body:    ['Inter', 'system-ui', 'sans-serif'],
        sans:    ['Inter', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        '2xl': '18px',
        '3xl': '24px',
      },
      animation: {
        'fade-in-up':  'fadeInUp 0.5s cubic-bezier(0.16,1,0.3,1) forwards',
        'fade-in':     'fadeIn 0.4s ease-out forwards',
        'pulse-glow':  'pulseGlow 2.5s ease-in-out infinite',
        'spin-slow':   'spinSlow 24s linear infinite',
        'float':       'float 5s ease-in-out infinite',
        'shimmer':     'shimmer 1.8s ease infinite',
      },
    },
  },
  plugins: [],
};

export default config;

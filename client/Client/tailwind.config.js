/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],

  // Dark mode is controlled via the data-mode="dark" attribute on <html>
  darkMode: ['attribute', '[data-mode="dark"]'],

  theme: {
    extend: {

      // ─── Theme-aware color tokens ───────────────────────────────────────────
      // Every color resolves through a CSS custom property set by ThemeContext.
      // Usage: bg-theme-bg, text-theme-text, border-theme-border/50, etc.
      // The <alpha-value> placeholder enables Tailwind opacity modifiers:
      //   bg-theme-primary/20  →  rgb(var(--clr-primary) / 0.2)
      colors: {
        theme: {
          bg:               'rgb(var(--clr-bg)             / <alpha-value>)',
          surface:          'rgb(var(--clr-surface)         / <alpha-value>)',
          'surface-alt':    'rgb(var(--clr-surface-alt)     / <alpha-value>)',
          'surface-hover':  'rgb(var(--clr-surface-hover)   / <alpha-value>)',
          border:           'rgb(var(--clr-border)          / <alpha-value>)',
          'border-subtle':  'rgb(var(--clr-border-subtle)   / <alpha-value>)',
          text:             'rgb(var(--clr-text)            / <alpha-value>)',
          'text-muted':     'rgb(var(--clr-text-muted)      / <alpha-value>)',
          'text-disabled':  'rgb(var(--clr-text-disabled)   / <alpha-value>)',
          'text-inverse':   'rgb(var(--clr-text-inverse)    / <alpha-value>)',
          primary:          'rgb(var(--clr-primary)         / <alpha-value>)',
          'primary-hover':  'rgb(var(--clr-primary-hover)   / <alpha-value>)',
          'primary-fg':     'rgb(var(--clr-primary-fg)      / <alpha-value>)',
          accent:           'rgb(var(--clr-accent)          / <alpha-value>)',
          'accent-hover':   'rgb(var(--clr-accent-hover)    / <alpha-value>)',
          'accent-fg':      'rgb(var(--clr-accent-fg)       / <alpha-value>)',
          success:          'rgb(var(--clr-success)         / <alpha-value>)',
          warning:          'rgb(var(--clr-warning)         / <alpha-value>)',
          error:            'rgb(var(--clr-error)           / <alpha-value>)',
          info:             'rgb(var(--clr-info)            / <alpha-value>)',
          nav:              'rgb(var(--clr-nav)             / <alpha-value>)',
          ring:             'rgb(var(--clr-ring)            / <alpha-value>)',
        },
      },

      // ─── Typography ─────────────────────────────────────────────────────────
      fontFamily: {
        sans:    ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
        display: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
        mono:    ['JetBrains Mono', 'Menlo', 'Monaco', 'Consolas', 'monospace'],
      },

      fontSize: {
        '2xs': ['0.625rem', { lineHeight: '0.875rem' }],
      },

      // ─── Spacing ────────────────────────────────────────────────────────────
      spacing: {
        18:  '4.5rem',
        22:  '5.5rem',
        30:  '7.5rem',
        128: '32rem',
      },

      // ─── Border radius ───────────────────────────────────────────────────────
      borderRadius: {
        '4xl': '2rem',
        '5xl': '2.5rem',
      },

      // ─── Box shadows ────────────────────────────────────────────────────────
      boxShadow: {
        'glow-primary': '0 0 20px rgb(var(--clr-primary) / 0.35)',
        'glow-accent':  '0 0 20px rgb(var(--clr-accent)  / 0.35)',
        'card':         '0 2px 12px rgb(0 0 0 / 0.08), 0 1px 3px rgb(0 0 0 / 0.06)',
        'card-hover':   '0 8px 32px rgb(0 0 0 / 0.14), 0 2px 8px rgb(0 0 0 / 0.08)',
        'modal':        '0 24px 64px rgb(0 0 0 / 0.30)',
        'nav':          '0 1px 0 rgb(0 0 0 / 0.08)',
      },

      // ─── Transitions ────────────────────────────────────────────────────────
      transitionDuration: {
        250: '250ms',
        350: '350ms',
        400: '400ms',
      },

      // ─── Animations ─────────────────────────────────────────────────────────
      animation: {
        // Page / section entrance
        'fade-up':        'fadeUp 0.5s ease-out forwards',
        'fade-in':        'fadeIn 0.4s ease-out forwards',
        'slide-in-right': 'slideInRight 0.4s ease-out forwards',
        'slide-in-left':  'slideInLeft 0.4s ease-out forwards',
        'slide-up':       'slideUp 0.35s cubic-bezier(0.16, 1, 0.3, 1) forwards',

        // Skeleton shimmer
        shimmer:          'shimmer 1.8s infinite linear',

        // Attention
        'pulse-slow':     'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'bounce-soft':    'bounceSoft 1.4s ease-in-out infinite',
        'spin-slow':      'spin 2.4s linear infinite',

        // Existing (kept for backward compat)
        blob:             'blob 8s infinite',
        wave:             'wave 12s infinite alternate',
      },

      keyframes: {
        fadeUp: {
          '0%':   { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          '0%':   { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideInRight: {
          '0%':   { opacity: '0', transform: 'translateX(24px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        slideInLeft: {
          '0%':   { opacity: '0', transform: 'translateX(-24px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        slideUp: {
          '0%':   { opacity: '0', transform: 'translateY(100%)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        shimmer: {
          '0%':   { backgroundPosition: '-400px 0' },
          '100%': { backgroundPosition:  '400px 0' },
        },
        bounceSoft: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%':      { transform: 'translateY(-6px)' },
        },
        blob: {
          '0%':   { transform: 'translate(0px, 0px) scale(1)' },
          '33%':  { transform: 'translate(40px, -60px) scale(1.15)' },
          '66%':  { transform: 'translate(-30px, 30px) scale(0.9)' },
          '100%': { transform: 'translate(0px, 0px) scale(1)' },
        },
        wave: {
          '0%':   { d: 'M0,0 C360,90 780,130 1440,50 V140 H0 Z' },
          '50%':  { d: 'M0,20 C400,110 820,90 1440,70 V140 H0 Z' },
          '100%': { d: 'M0,10 C320,70 760,120 1440,30 V140 H0 Z' },
        },
      },

      // ─── Backdrop blur ──────────────────────────────────────────────────────
      backdropBlur: {
        xs: '2px',
      },
    },
  },

  plugins: [],
};

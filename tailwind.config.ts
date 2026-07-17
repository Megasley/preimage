import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './content/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        preimage: {
          bg: 'var(--color-bg)',
          'bg-subtle': 'var(--color-bg-subtle)',
          surface: 'var(--color-surface)',
          'surface-hover': 'var(--color-surface-hover)',
          elevated: 'var(--color-elevated)',
          border: 'var(--color-border)',
          'border-strong': 'var(--color-border-strong)',
          muted: 'var(--color-muted)',
          'muted-light': 'var(--color-muted-light)',
          text: 'var(--color-text)',
          'text-secondary': 'var(--color-text-secondary)',
          accent: 'var(--color-accent)',
          'accent-hover': 'var(--color-accent-hover)',
          'accent-muted': 'var(--color-accent-muted)',
          secondary: 'var(--color-secondary)',
          'secondary-muted': 'var(--color-secondary-muted)',
          tertiary: 'var(--color-tertiary)',
          'tertiary-muted': 'var(--color-tertiary-muted)',
          success: 'var(--color-success)',
          'success-muted': 'var(--color-success-muted)',
          error: 'var(--color-error)',
          'error-muted': 'var(--color-error-muted)',
          streak: 'var(--color-streak)',
          'streak-muted': 'var(--color-streak-muted)',
          locked: 'var(--color-locked)',
          unlocked: 'var(--color-unlocked)',
          completed: 'var(--color-completed)',
        },
      },
      fontFamily: {
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
        body: ['var(--font-body)', 'var(--font-sans)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'ui-monospace', 'monospace'],
        display: ['var(--font-display)', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        display: ['2.75rem', { lineHeight: '1.05', letterSpacing: '-0.04em', fontWeight: '700' }],
        title: ['1.875rem', { lineHeight: '1.15', letterSpacing: '-0.03em', fontWeight: '600' }],
        heading: ['1.25rem', { lineHeight: '1.3', letterSpacing: '-0.02em', fontWeight: '600' }],
        body: ['1rem', { lineHeight: '1.7' }],
        small: ['0.875rem', { lineHeight: '1.55' }],
        caption: ['0.75rem', { lineHeight: '1.45', letterSpacing: '0.02em' }],
        micro: ['0.6875rem', { lineHeight: '1.4', letterSpacing: '0.04em' }],
      },
      spacing: {
        section: '3rem',
        card: '1.5rem',
        'card-lg': '2rem',
      },
      borderRadius: {
        card: '1rem',
        'card-lg': '1.25rem',
        pill: '9999px',
      },
      maxWidth: {
        content: '42rem',
        wide: '56rem',
        editor: '100%',
      },
      boxShadow: {
        soft: '0 2px 8px -2px rgba(0, 0, 0, 0.35), 0 4px 16px -4px rgba(0, 0, 0, 0.25)',
        card: '0 4px 24px -4px rgba(10, 10, 25, 0.45), 0 0 0 1px var(--color-border)',
        glow: '0 0 40px -6px var(--color-accent-glow)',
        'glow-success': '0 0 32px -6px rgba(61, 220, 151, 0.45)',
        'glow-cyan': '0 0 32px -6px rgba(62, 230, 255, 0.4)',
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'mesh-accent': 'var(--gradient-mesh)',
        'gradient-accent': 'linear-gradient(135deg, var(--color-accent) 0%, var(--color-secondary) 100%)',
        'gradient-surface': 'linear-gradient(180deg, var(--color-surface) 0%, var(--color-bg-subtle) 100%)',
      },
      animation: {
        'fade-in': 'fade-in 0.4s ease-out forwards',
        'fade-in-up': 'fade-in-up 0.5s ease-out forwards',
        'scale-in': 'scale-in 0.35s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'slide-in-right': 'slide-in-right 0.45s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        shimmer: 'shimmer 2.5s ease-in-out infinite',
        'pulse-soft': 'pulse-soft 2s ease-in-out infinite',
        'progress-fill': 'progress-fill 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards',
      },
      keyframes: {
        'fade-in': {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        'fade-in-up': {
          from: { opacity: '0', transform: 'translateY(12px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        'scale-in': {
          from: { opacity: '0', transform: 'scale(0.92)' },
          to: { opacity: '1', transform: 'scale(1)' },
        },
        'slide-in-right': {
          from: { opacity: '0', transform: 'translateX(24px)' },
          to: { opacity: '1', transform: 'translateX(0)' },
        },
        shimmer: {
          '0%, 100%': { opacity: '0.5' },
          '50%': { opacity: '1' },
        },
        'pulse-soft': {
          '0%, 100%': { opacity: '0.6' },
          '50%': { opacity: '1' },
        },
        'progress-fill': {
          from: { transform: 'scaleX(0)' },
          to: { transform: 'scaleX(1)' },
        },
      },
      transitionTimingFunction: {
        spring: 'cubic-bezier(0.16, 1, 0.3, 1)',
      },
    },
  },
  plugins: [],
}

export default config

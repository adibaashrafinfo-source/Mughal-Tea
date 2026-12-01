import type { Config } from 'tailwindcss'
import tokens from '../data/design-tokens.json'

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: tokens.colors.navy,
        'navy-deep': tokens.colors.navyDeep,
        gold: tokens.colors.gold,
        'gold-light': tokens.colors.goldLight,
        'gold-text': tokens.colors.goldTextOnLight,
        cream: tokens.colors.cream,
        'cream-alt': tokens.colors.creamAlt,
        'tea-green': tokens.colors.teaGreen,
        ink: tokens.colors.ink,
        whatsapp: tokens.colors.whatsapp,
        border: tokens.colors.border,
        'border-soft': tokens.colors.borderSoft,
      },
      borderRadius: {
        card: '24px',
        input: tokens.radius.input,
      },
      fontFamily: {
        body: ['Hind Siliguri', 'sans-serif'],
        'heading-bn': ['Noto Serif Bengali', 'serif'],
        'heading-en': ['Playfair Display', 'serif'],
      },
    },
  },
  plugins: [],
} satisfies Config

import type { Config } from 'tailwindcss'
import tokens from '../data/design-tokens.json'

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: tokens.color.navy,
        'navy-deep': tokens.color.navyDeep,
        gold: tokens.color.gold,
        'gold-deep': tokens.color.goldDeep,
        'gold-text': tokens.color.goldText,
        cream: tokens.color.cream,
        'cream-alt': tokens.color.creamAlt,
        'cream-selected': tokens.color.creamSelected,
        'cream-pure': tokens.color.creamPure,
        'border-sand': tokens.color.borderSand,
        'border-cream': tokens.color.borderCream,
        'tea-green': tokens.color.teaGreen,
      },
      borderRadius: {
        card: tokens.radius.card,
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

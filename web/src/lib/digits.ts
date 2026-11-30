import type { Locale } from '@/i18n/types'

const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯']

export function bnDigits(s: string | number): string {
  return String(s).replace(/\d/g, (d) => BN_DIGITS[Number(d)])
}

export function formatNumber(n: number, locale: Locale): string {
  const withSeparators = n.toLocaleString('en-US')
  return locale === 'bn' ? bnDigits(withSeparators) : withSeparators
}

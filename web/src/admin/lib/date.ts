import type { AdminLocale } from '@/admin/i18n/AdminLocaleContext'
import { bnDigits } from '@/admin/i18n/AdminLocaleContext'

const BN_MONTHS_FULL = [
  'জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন',
  'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর',
]
const BN_MONTHS_SHORT = ['জানু', 'ফেব', 'মার্চ', 'এপ্রি', 'মে', 'জুন', 'জুলা', 'আগ', 'সেপ্ট', 'অক্টো', 'নভে', 'ডিসে']
const EN_MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

function pad2(n: number): string {
  return n < 10 ? `0${n}` : String(n)
}

export function formatLongDate(d: Date, locale: AdminLocale): string {
  if (locale === 'bn') {
    return `${bnDigits(d.getDate())} ${BN_MONTHS_FULL[d.getMonth()]} ${bnDigits(d.getFullYear())}`
  }
  return d.toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' })
}

export function formatTime(d: Date, locale: AdminLocale): string {
  const h = pad2(d.getHours())
  const m = pad2(d.getMinutes())
  return locale === 'bn' ? `${bnDigits(h)}:${bnDigits(m)}` : `${h}:${m}`
}

/** "আজ, ১১:৪২" / "গতকাল, ১৮:২০" / "২৮ নভ, ১৬:৪০" — matches the reference's recent-orders date style. */
export function formatRelativeDay(iso: string, locale: AdminLocale, todayLabel: string, yesterdayLabel: string): string {
  const d = new Date(iso)
  const now = new Date()
  const startOfDay = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime()
  const diffDays = Math.round((startOfDay(now) - startOfDay(d)) / 86400000)
  const time = formatTime(d, locale)

  if (diffDays === 0) return `${todayLabel}, ${time}`
  if (diffDays === 1) return `${yesterdayLabel}, ${time}`

  const day = locale === 'bn' ? bnDigits(d.getDate()) : String(d.getDate())
  const month = locale === 'bn' ? BN_MONTHS_SHORT[d.getMonth()] : EN_MONTHS_SHORT[d.getMonth()]
  return `${day} ${month}, ${time}`
}

import type { Locale } from '@/i18n/types'
import { content } from '@/lib/content'
import { formatNumber } from '@/lib/digits'

export function formatMoney(amount: number, locale: Locale): string {
  return `${content.commerce.currencySymbol} ${formatNumber(amount, locale)}`
}

export interface DeliveryCalc {
  subtotal: number
  delivery: number
  total: number
  freeLeft: number
  freePct: number
  isFree: boolean
}

export function calcDelivery(
  subtotal: number,
  zoneFee: number,
  threshold: number = content.commerce.freeDeliveryThreshold,
): DeliveryCalc {
  const isFree = subtotal === 0 || subtotal >= threshold
  const delivery = isFree ? 0 : zoneFee
  const total = subtotal + delivery
  const freeLeft = Math.max(0, threshold - subtotal)
  const freePct = Math.min(100, Math.round((subtotal / threshold) * 100))
  return { subtotal, delivery, total, freeLeft, freePct, isFree }
}

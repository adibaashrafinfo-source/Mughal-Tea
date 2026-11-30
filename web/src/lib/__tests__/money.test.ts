import { describe, expect, it } from 'vitest'
import { calcDelivery, formatMoney } from '@/lib/money'

describe('calcDelivery', () => {
  it('charges the zone fee below the free-delivery threshold', () => {
    const result = calcDelivery(1000, 60)
    expect(result.delivery).toBe(60)
    expect(result.total).toBe(1060)
    expect(result.isFree).toBe(false)
    expect(result.freeLeft).toBe(500)
  })

  it('is free at or above the threshold', () => {
    expect(calcDelivery(1500, 60).delivery).toBe(0)
    expect(calcDelivery(2000, 60).delivery).toBe(0)
  })

  it('is free for an empty cart', () => {
    const result = calcDelivery(0, 60)
    expect(result.delivery).toBe(0)
    expect(result.total).toBe(0)
  })

  it('caps the free-delivery progress percentage at 100', () => {
    expect(calcDelivery(3000, 60).freePct).toBe(100)
  })
})

describe('formatMoney', () => {
  it('prefixes the currency symbol and formats digits per locale', () => {
    expect(formatMoney(480, 'en')).toBe('৳ 480')
    expect(formatMoney(480, 'bn')).toBe('৳ ৪৮০')
  })
})

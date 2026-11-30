import { describe, expect, it } from 'vitest'
import { bnDigits, formatNumber } from '@/lib/digits'

describe('bnDigits', () => {
  it('converts Latin digits to Bangla digits', () => {
    expect(bnDigits(1500)).toBe('১৫০০')
    expect(bnDigits('01322-551100')).toBe('০১৩২২-৫৫১১০০')
  })
})

describe('formatNumber', () => {
  it('formats with Latin digits and thousands separator in en', () => {
    expect(formatNumber(1500, 'en')).toBe('1,500')
  })

  it('formats with Bangla digits and thousands separator in bn', () => {
    expect(formatNumber(1500, 'bn')).toBe('১,৫০০')
  })
})

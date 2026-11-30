import { describe, expect, it } from 'vitest'
import { isValidBdPhone, normalizeBdPhone } from '@/lib/phone'

describe('isValidBdPhone', () => {
  it('accepts valid BD mobile numbers', () => {
    expect(isValidBdPhone('01322551100')).toBe(true)
    expect(isValidBdPhone('+8801322551100')).toBe(true)
    expect(isValidBdPhone('8801322551100')).toBe(true)
  })

  it('rejects invalid numbers', () => {
    expect(isValidBdPhone('123456')).toBe(false)
    expect(isValidBdPhone('01222551100')).toBe(false) // second digit must be 3-9
    expect(isValidBdPhone('0132255110')).toBe(false) // too short
  })
})

describe('normalizeBdPhone', () => {
  it('normalizes to 01XXXXXXXXX', () => {
    expect(normalizeBdPhone('+8801322551100')).toBe('01322551100')
    expect(normalizeBdPhone('8801322551100')).toBe('01322551100')
    expect(normalizeBdPhone('01322551100')).toBe('01322551100')
  })
})

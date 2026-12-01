import { describe, expect, it } from 'vitest'
import { barPercent, stockStatus } from './status'

describe('stockStatus', () => {
  it('is out when stock is zero or negative', () => {
    expect(stockStatus(0, 30)).toBe('out')
    expect(stockStatus(-5, 30)).toBe('out')
  })

  it('is low when stock is positive but at or below min', () => {
    expect(stockStatus(1, 30)).toBe('low')
    expect(stockStatus(30, 30)).toBe('low')
  })

  it('is ok when stock is above min', () => {
    expect(stockStatus(31, 30)).toBe('ok')
    expect(stockStatus(120, 30)).toBe('ok')
  })
})

describe('barPercent', () => {
  it('scales stock against 2x min-stock, capped at 100', () => {
    expect(barPercent(0, 30)).toBe(0)
    expect(barPercent(18, 25)).toBe(36)
    expect(barPercent(9, 30)).toBe(15)
    expect(barPercent(30, 30)).toBe(50)
    expect(barPercent(60, 30)).toBe(100)
    expect(barPercent(200, 30)).toBe(100)
  })

  it('treats a zero min-stock as untracked and only cares about presence of stock', () => {
    expect(barPercent(5, 0)).toBe(100)
    expect(barPercent(0, 0)).toBe(0)
  })
})

import { content, type Product } from '@/lib/content'
import type { CartLine, PackSize } from '@/cart/types'
import { calcDelivery, type DeliveryCalc } from '@/lib/money'

export interface ResolvedLine extends CartLine {
  product: Product
  unitPrice: number
  lineTotal: number
  variantId: number | null
}

export type PriceLookup = (productId: string, size: PackSize) => { price: number; variantId: number | null }

const defaultLookup: PriceLookup = (productId, size) => {
  const product = content.products.find((p) => p.id === productId)
  const price = product ? product.prices[String(size) as '100' | '200' | '500'] : 0
  return { price, variantId: null }
}

export function resolveLines(lines: CartLine[], getPrice: PriceLookup = defaultLookup): ResolvedLine[] {
  return lines
    .map((line) => {
      const product = content.products.find((p) => p.id === line.productId)
      if (!product) return null
      const { price: unitPrice, variantId } = getPrice(line.productId, line.sizeGrams)
      return { ...line, product, unitPrice, lineTotal: unitPrice * line.qty, variantId }
    })
    .filter((l): l is ResolvedLine => l !== null)
}

export function cartSubtotal(lines: CartLine[], getPrice: PriceLookup = defaultLookup): number {
  return resolveLines(lines, getPrice).reduce((sum, l) => sum + l.lineTotal, 0)
}

export function cartDelivery(lines: CartLine[], zoneFee: number, getPrice: PriceLookup = defaultLookup): DeliveryCalc {
  return calcDelivery(cartSubtotal(lines, getPrice), zoneFee)
}

export type { PackSize }

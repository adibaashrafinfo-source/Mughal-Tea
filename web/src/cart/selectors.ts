import { content, type Product } from '@/lib/content'
import type { CartLine, PackSize } from '@/cart/types'
import { calcDelivery, type DeliveryCalc } from '@/lib/money'

export interface ResolvedLine extends CartLine {
  product: Product
  unitPrice: number
  lineTotal: number
}

export function resolveLines(lines: CartLine[]): ResolvedLine[] {
  return lines
    .map((line) => {
      const product = content.products.find((p) => p.id === line.productId)
      if (!product) return null
      const unitPrice = product.prices[String(line.sizeGrams) as '100' | '200' | '500']
      return { ...line, product, unitPrice, lineTotal: unitPrice * line.qty }
    })
    .filter((l): l is ResolvedLine => l !== null)
}

export function cartSubtotal(lines: CartLine[]): number {
  return resolveLines(lines).reduce((sum, l) => sum + l.lineTotal, 0)
}

export function cartDelivery(lines: CartLine[], zoneFee: number): DeliveryCalc {
  return calcDelivery(cartSubtotal(lines), zoneFee)
}

export type { PackSize }

export type PackSize = 100 | 200 | 500

export interface CartLine {
  productId: string
  sizeGrams: PackSize
  qty: number
}

export function lineKey(productId: string, sizeGrams: PackSize): string {
  return `${productId}-${sizeGrams}`
}

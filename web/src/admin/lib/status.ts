export type StockStatus = 'ok' | 'low' | 'out'

export function stockStatus(stockQty: number, minStock: number): StockStatus {
  if (stockQty <= 0) return 'out'
  if (stockQty <= minStock) return 'low'
  return 'ok'
}

/** Visual fill % for the inventory bar: stock as a share of 2x the min-stock threshold, capped at 100. */
export function barPercent(stockQty: number, minStock: number): number {
  if (minStock <= 0) return stockQty > 0 ? 100 : 0
  return Math.max(0, Math.min(100, Math.round((stockQty / (minStock * 2)) * 100)))
}

export function barColor(status: StockStatus): string {
  if (status === 'out') return '#C0392B'
  return '#D9A520'
}

export const ORDER_STATUSES = [
  'pending',
  'confirmed',
  'shipped',
  'delivered',
  'cancelled',
  'returned',
] as const
export type OrderStatus = (typeof ORDER_STATUSES)[number]

const ORDER_STATUS_CHIP: Record<OrderStatus, string> = {
  pending: 'c-low',
  confirmed: 'c-info',
  shipped: 'c-gold',
  delivered: 'c-ok',
  cancelled: 'c-out',
  returned: 'c-mute',
}

export function orderStatusChipClass(status: string): string {
  return ORDER_STATUS_CHIP[status as OrderStatus] ?? 'c-mute'
}

export const USE_MOCK = import.meta.env.VITE_USE_MOCK === '1'
export const API_BASE = import.meta.env.VITE_API_BASE || '/api'

export interface ApiVariant {
  id: number
  sizeGrams: number
  price: number
  inStock: boolean
}

export interface ApiProduct {
  id: number
  slug: string
  variants: ApiVariant[]
}

export interface ApiZone {
  id: string
  fee: number
  label: { bn: string; en: string }
}

export interface ApiZonesResponse {
  zones: ApiZone[]
  freeDeliveryThreshold: number
  payments: { bkash: string | null; nagad: string | null }
  hotline: string | null
  whatsapp: string | null
}

async function apiGet<T>(path: string): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, { credentials: 'include' })
  if (!res.ok) {
    throw new Error(`GET ${path} failed: ${res.status}`)
  }
  return res.json() as Promise<T>
}

export async function fetchCatalog(): Promise<{ products: ApiProduct[] }> {
  const data = await apiGet<{ ok: boolean; products: ApiProduct[] }>('/products.php')
  return { products: data.products }
}

export async function fetchZones(): Promise<ApiZonesResponse> {
  const data = await apiGet<{ ok: boolean } & ApiZonesResponse>('/zones.php')
  return data
}

export interface OrderPayload {
  name: string
  phone: string
  district: string
  thana: string
  address: string
  note?: string
  zoneId: string
  paymentMethod: string
  trxId?: string
  locale: 'bn' | 'en'
  items: Array<{ variantId: number; qty: number }>
  website: string
}

export interface OrderSuccess {
  ok: true
  orderNo: string
  total: number
}

export interface OrderValidationError {
  ok: false
  errors: Record<string, string>
}

export interface OrderServerError {
  ok: false
  error: string
}

export async function submitOrder(
  payload: OrderPayload,
): Promise<OrderSuccess | OrderValidationError | OrderServerError> {
  const res = await fetch(`${API_BASE}/orders.php`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(payload),
  })
  const data = await res.json()
  return data
}

import { API_BASE } from '@/lib/api'

export interface AdminUser {
  id: number
  email: string
  name: string
  role: 'owner' | 'staff'
}

let csrfToken: string | null = null

export function setCsrfToken(token: string | null) {
  csrfToken = token
}

async function adminFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const method = (options.method ?? 'GET').toUpperCase()
  const headers: Record<string, string> = { ...(options.headers as Record<string, string>) }
  if (method !== 'GET' && csrfToken) {
    headers['X-CSRF-Token'] = csrfToken
  }
  if (options.body && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json'
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    method,
    headers,
    credentials: 'include',
  })

  const data = (await res.json()) as T & { ok: boolean; error?: string }
  if (!res.ok || data.ok === false) {
    throw new Error(data.error ?? `Request to ${path} failed (${res.status})`)
  }
  return data
}

export function adminLogin(email: string, password: string) {
  return adminFetch<{ admin: AdminUser; csrfToken: string }>('/admin/login.php', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  })
}

export function adminLogout() {
  return adminFetch<Record<string, never>>('/admin/logout.php', { method: 'POST' })
}

export function adminMe() {
  return adminFetch<{ admin: AdminUser | null; csrfToken?: string }>('/admin/me.php')
}

export interface AdminOrderRow {
  id: number
  order_no: string
  customer_name: string
  phone: string
  district: string
  total: string
  payment_method: string
  payment_status: string
  status: string
  courier_ref: string | null
  items_summary: string
  created_at: string
}

export function adminListOrders(params: Record<string, string>) {
  const qs = new URLSearchParams(params).toString()
  return adminFetch<{ orders: AdminOrderRow[]; page: number; perPage: number; total: number }>(
    `/admin/orders.php${qs ? `?${qs}` : ''}`,
  )
}

export function adminGetOrderStatusCounts() {
  return adminFetch<{ total: number; counts: Record<string, number> }>('/admin/order-status-counts.php')
}

export interface AdminOrderItem {
  id: number
  product_name: string
  size_grams: number
  unit_price: string
  qty: number
  line_total: string
}

export interface AdminOrderStatusLog {
  id: number
  status: string
  note: string | null
  admin_id: number | null
  created_at: string
}

export interface AdminOrderDetail {
  [key: string]: unknown
  id: number
  order_no: string
  customer_name: string
  phone: string
  district: string
  thana: string
  address: string
  note: string | null
  zone_id: string
  subtotal: string
  delivery_fee: string
  total: string
  payment_method: string
  payment_trx_id: string | null
  payment_status: string
  status: string
  courier_ref: string | null
  locale: string
  created_at: string
}

export function adminGetOrder(id: number) {
  return adminFetch<{ order: AdminOrderDetail; items: AdminOrderItem[]; statusLog: AdminOrderStatusLog[] }>(
    `/admin/order.php?id=${id}`,
  )
}

export function adminUpdateOrder(id: number, patch: { status?: string; paymentStatus?: string; courierRef?: string | null; note?: string }) {
  return adminFetch<Record<string, never>>('/admin/order.php', {
    method: 'POST',
    body: JSON.stringify({ id, ...patch }),
  })
}

export function exportOrdersUrl(params: Record<string, string>): string {
  const qs = new URLSearchParams(params).toString()
  return `${API_BASE}/admin/export.php${qs ? `?${qs}` : ''}`
}

export interface AdminProduct {
  id: number
  slug: string
  name: string
  category: string
  headline_bn: string
  headline_en: string
  badge_bn: string | null
  badge_en: string | null
  image_url: string
  theme_json: string | null
  sort_order: number
  is_active: number
}

export function adminListProducts() {
  return adminFetch<{ products: AdminProduct[] }>('/admin/products.php')
}

export function adminUpdateProduct(id: number, patch: Record<string, unknown>) {
  return adminFetch<Record<string, never>>('/admin/products.php', {
    method: 'POST',
    body: JSON.stringify({ id, ...patch }),
  })
}

export interface AdminVariant {
  id: number
  product_id: number
  size_grams: number
  price: string
  stock_qty: number | null
  is_active: number
}

export function adminListVariants() {
  return adminFetch<{ variants: AdminVariant[] }>('/admin/variants.php')
}

export function adminUpdateVariant(id: number, patch: { price?: number; stockQty?: number | null; isActive?: boolean }) {
  return adminFetch<Record<string, never>>('/admin/variants.php', {
    method: 'POST',
    body: JSON.stringify({ id, ...patch }),
  })
}

export interface AdminZone {
  id: string
  label_bn: string
  label_en: string
  fee: string
  sort_order: number
  is_active: number
}

export function adminListZones() {
  return adminFetch<{ zones: AdminZone[] }>('/admin/zones.php')
}

export function adminUpdateZone(id: string, patch: { fee?: number; labelBn?: string; labelEn?: string; isActive?: boolean }) {
  return adminFetch<Record<string, never>>('/admin/zones.php', {
    method: 'POST',
    body: JSON.stringify({ id, ...patch }),
  })
}

export function adminGetSettings() {
  return adminFetch<{ settings: Record<string, string> }>('/admin/settings.php')
}

export function adminUpdateSettings(patch: Record<string, string>) {
  return adminFetch<Record<string, never>>('/admin/settings.php', {
    method: 'POST',
    body: JSON.stringify(patch),
  })
}

export interface AdminBlockedPhone {
  phone: string
  reason: string | null
  created_at: string
}

export function adminListBlockedPhones() {
  return adminFetch<{ phones: AdminBlockedPhone[] }>('/admin/blocked-phones.php')
}

export function adminBlockPhone(phone: string, reason?: string) {
  return adminFetch<Record<string, never>>('/admin/blocked-phones.php', {
    method: 'POST',
    body: JSON.stringify({ phone, reason }),
  })
}

export function adminUnblockPhone(phone: string) {
  return adminFetch<Record<string, never>>('/admin/blocked-phones.php', {
    method: 'DELETE',
    body: JSON.stringify({ phone }),
  })
}

export interface AdminLowStockItem {
  variantId: number
  productName: string
  sizeGrams: number
  stockQty: number
  minStock: number
}

export interface AdminRecentOrder {
  order_no: string
  customer_name: string
  district: string
  total: string
  status: string
  created_at: string
}

export interface AdminProductShare {
  productName: string
  revenue: number
}

export interface AdminStats {
  today: { orders: number; sales: number; ordersChangePct: number | null; salesChangePct: number | null }
  pendingOrders: number
  lowStockCount: number
  lowStockItems: AdminLowStockItem[]
  trend: Array<{ date: string; value: number }>
  recentOrders: AdminRecentOrder[]
  productShare: AdminProductShare[]
  courier: { inTransit: number; delivered: number; returned: number }
}

export function adminGetStats() {
  return adminFetch<AdminStats>('/admin/stats.php')
}

export function adminGetBadges() {
  return adminFetch<{ pendingOrders: number; lowStock: number }>('/admin/badges.php')
}

export interface AdminInventoryRow {
  id: number
  product_id: number
  product_name: string
  size_grams: number
  sku: string | null
  price: string
  stock_qty: number | null
  min_stock: number
  is_active: number
}

export function adminListInventory() {
  return adminFetch<{ variants: AdminInventoryRow[] }>('/admin/inventory.php')
}

export type StockMovementReason = 'stock_in' | 'manual_out' | 'return' | 'correction'

export function adminAdjustStock(variantId: number, changeQty: number, reason: StockMovementReason, note?: string) {
  return adminFetch<{ stockQty: number }>('/admin/stock-adjust.php', {
    method: 'POST',
    body: JSON.stringify({ variantId, changeQty, reason, note }),
  })
}

export interface AdminStockMovement {
  id: number
  change_qty: number
  reason: StockMovementReason | 'order'
  note: string | null
  balance_after: number
  created_at: string
}

export function adminListStockMovements(variantId: number) {
  return adminFetch<{ movements: AdminStockMovement[] }>(`/admin/stock-movements.php?variantId=${variantId}`)
}

export type ReportPeriod = '7d' | '30d' | 'year'

export interface AdminReport {
  period: ReportPeriod
  kpis: {
    revenue: number
    revenueChangePct: number | null
    orders: number
    deliveredOrders: number
    aov: number
    deliverySuccessPct: number | null
  }
  bars: Array<{ label: string; value: number }>
  topProducts: Array<{ productName: string; revenue: number; packs: number }>
  zoneBreakdown: Array<{ label: string; pct: number }>
  paymentBreakdown: Array<{ method: string; pct: number }>
  dailySummary: Array<{ date: string; orders: number; sales: number; delivered: number }>
}

export function adminGetReport(period: ReportPeriod) {
  return adminFetch<AdminReport>(`/admin/reports.php?period=${period}`)
}

export function exportReportCsvUrl(period: ReportPeriod): string {
  return `${API_BASE}/admin/export.php?report=1&period=${period}`
}

export interface AdminUserRow {
  id: number
  email: string
  name: string
  role: 'owner' | 'staff'
  last_login_at: string | null
  created_at: string
}

export function adminListUsers() {
  return adminFetch<{ users: AdminUserRow[] }>('/admin/users.php')
}

export interface AdminProfile {
  id: number
  email: string
  name: string
  phone: string | null
  role: 'owner' | 'staff'
  twoFactorEnabled: boolean
  createdAt: string
}

export function adminGetProfile() {
  return adminFetch<{ profile: AdminProfile; processedOrders: number }>('/admin/profile.php')
}

export function adminUpdateProfile(patch: { name?: string; phone?: string | null; twoFactorEnabled?: boolean }) {
  return adminFetch<Record<string, never>>('/admin/profile.php', { method: 'POST', body: JSON.stringify(patch) })
}

export function adminChangePassword(currentPassword: string, newPassword: string) {
  return adminFetch<Record<string, never>>('/admin/password.php', {
    method: 'POST',
    body: JSON.stringify({ currentPassword, newPassword }),
  })
}

export interface AdminSession {
  id: number
  deviceLabel: string
  ipAddress: string | null
  createdAt: string
  revoked: boolean
  isCurrent: boolean
}

export function adminListSessions() {
  return adminFetch<{ sessions: AdminSession[] }>('/admin/sessions.php')
}

export function adminRevokeSession(id: number) {
  return adminFetch<Record<string, never>>('/admin/sessions.php', { method: 'POST', body: JSON.stringify({ id }) })
}

export interface AdminCourierProvider {
  code: 'steadfast' | 'pathao' | 'redx'
  name: string
  isEnabled: boolean
  hasCredentials: boolean
}

export function adminListCourierProviders() {
  return adminFetch<{ providers: AdminCourierProvider[] }>('/admin/courier/providers.php')
}

export function adminSetCourierProviderEnabled(code: string, isEnabled: boolean) {
  return adminFetch<Record<string, never>>('/admin/courier/providers.php', {
    method: 'POST',
    body: JSON.stringify({ code, isEnabled }),
  })
}

export interface AdminCourierConfig {
  apiKeyMasked: string | null
  apiSecretMasked: string | null
  webhookPath: string
  pickupAddress: string
  autoSend: boolean
  collectCod: boolean
  trackingSms: boolean
}

export function adminGetCourierConfig() {
  return adminFetch<{ config: AdminCourierConfig }>('/admin/courier/config.php')
}

export function adminUpdateCourierConfig(patch: {
  apiKey?: string
  apiSecret?: string
  pickupAddress?: string
  autoSend?: boolean
  collectCod?: boolean
  trackingSms?: boolean
}) {
  return adminFetch<Record<string, never>>('/admin/courier/config.php', { method: 'POST', body: JSON.stringify(patch) })
}

export function adminTestCourierConnection() {
  return adminFetch<{ message: string }>('/admin/courier/test.php', { method: 'POST' })
}

export function adminSendOrderToCourier(orderId: number) {
  return adminFetch<{ trackingCode: string }>('/admin/courier/send.php', {
    method: 'POST',
    body: JSON.stringify({ orderId }),
  })
}

export interface AdminConsignment {
  id: number
  trackingCode: string
  orderNo: string
  status: 'pending' | 'in_transit' | 'delivered' | 'returned' | 'cancelled'
  codAmount: number
  paymentMethod: string
  paymentStatus: string
  createdAt: string
}

export function adminListConsignments(limit = 10) {
  return adminFetch<{
    consignments: AdminConsignment[]
    summary: { inTransit: number; delivered: number; returned: number; pending: number; deliverySuccessPct: number | null }
  }>(`/admin/courier/consignments.php?limit=${limit}`)
}

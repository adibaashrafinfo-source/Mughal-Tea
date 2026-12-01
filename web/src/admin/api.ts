import { API_BASE, USE_MOCK } from '@/lib/api'
import { mockStore } from '@/admin/mock/store'

export interface AdminUser {
  id: number
  email: string
  name: string
  role: 'owner' | 'staff'
}

let csrfToken: string | null = null
let mockAdmin: AdminUser | null = null

export function setCsrfToken(token: string | null) {
  csrfToken = token
}

/** Mock mode resolves instantly from memory; a tiny delay keeps loading states from flashing oddly. */
async function withMock<T>(mockFn: () => T): Promise<T> {
  await new Promise((resolve) => setTimeout(resolve, 120))
  try {
    return mockFn()
  } catch (err) {
    throw err instanceof Error ? err : new Error('Mock request failed')
  }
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
  if (USE_MOCK) {
    return withMock(() => {
      if (!email || !password) throw new Error('Email and password are required')
      const res = mockStore.login(email)
      mockAdmin = res.admin
      csrfToken = res.csrfToken
      return res
    })
  }
  return adminFetch<{ admin: AdminUser; csrfToken: string }>('/admin/login.php', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  })
}

export function adminLogout() {
  if (USE_MOCK) {
    return withMock(() => {
      mockAdmin = null
      return {}
    })
  }
  return adminFetch<Record<string, never>>('/admin/logout.php', { method: 'POST' })
}

export function adminMe() {
  if (USE_MOCK) {
    return withMock(() => ({ admin: mockAdmin, csrfToken: mockAdmin ? 'mock-csrf-token' : undefined }))
  }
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
  if (USE_MOCK) return withMock(() => mockStore.listOrders(params))
  const qs = new URLSearchParams(params).toString()
  return adminFetch<{ orders: AdminOrderRow[]; page: number; perPage: number; total: number }>(
    `/admin/orders.php${qs ? `?${qs}` : ''}`,
  )
}

export function adminGetOrderStatusCounts() {
  if (USE_MOCK) return withMock(() => mockStore.orderStatusCounts())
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
  if (USE_MOCK) return withMock(() => mockStore.getOrder(id))
  return adminFetch<{ order: AdminOrderDetail; items: AdminOrderItem[]; statusLog: AdminOrderStatusLog[] }>(
    `/admin/order.php?id=${id}`,
  )
}

export function adminUpdateOrder(id: number, patch: { status?: string; paymentStatus?: string; courierRef?: string | null; note?: string }) {
  if (USE_MOCK) return withMock(() => mockStore.updateOrder(id, patch))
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
  if (USE_MOCK) return withMock(() => mockStore.listProducts())
  return adminFetch<{ products: AdminProduct[] }>('/admin/products.php')
}

export function adminUpdateProduct(id: number, patch: Record<string, unknown>) {
  if (USE_MOCK) return withMock(() => mockStore.updateProduct(id, patch))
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
  if (USE_MOCK) return withMock(() => mockStore.listVariants())
  return adminFetch<{ variants: AdminVariant[] }>('/admin/variants.php')
}

export function adminUpdateVariant(id: number, patch: { price?: number; stockQty?: number | null; isActive?: boolean }) {
  if (USE_MOCK) return withMock(() => mockStore.updateVariant(id, patch))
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
  if (USE_MOCK) return withMock(() => mockStore.listZones())
  return adminFetch<{ zones: AdminZone[] }>('/admin/zones.php')
}

export function adminUpdateZone(id: string, patch: { fee?: number; labelBn?: string; labelEn?: string; isActive?: boolean }) {
  if (USE_MOCK) return withMock(() => mockStore.updateZone(id, patch))
  return adminFetch<Record<string, never>>('/admin/zones.php', {
    method: 'POST',
    body: JSON.stringify({ id, ...patch }),
  })
}

export function adminGetSettings() {
  if (USE_MOCK) return withMock(() => mockStore.getSettings())
  return adminFetch<{ settings: Record<string, string> }>('/admin/settings.php')
}

export function adminUpdateSettings(patch: Record<string, string>) {
  if (USE_MOCK) return withMock(() => mockStore.updateSettings(patch))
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
  if (USE_MOCK) return withMock(() => mockStore.listBlockedPhones())
  return adminFetch<{ phones: AdminBlockedPhone[] }>('/admin/blocked-phones.php')
}

export function adminBlockPhone(phone: string, reason?: string) {
  if (USE_MOCK) return withMock(() => mockStore.blockPhone(phone, reason))
  return adminFetch<Record<string, never>>('/admin/blocked-phones.php', {
    method: 'POST',
    body: JSON.stringify({ phone, reason }),
  })
}

export function adminUnblockPhone(phone: string) {
  if (USE_MOCK) return withMock(() => mockStore.unblockPhone(phone))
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
  if (USE_MOCK) return withMock(() => mockStore.getStats())
  return adminFetch<AdminStats>('/admin/stats.php')
}

export function adminGetBadges() {
  if (USE_MOCK) return withMock(() => mockStore.getBadges())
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
  if (USE_MOCK) return withMock(() => mockStore.listInventory())
  return adminFetch<{ variants: AdminInventoryRow[] }>('/admin/inventory.php')
}

export type StockMovementReason = 'stock_in' | 'manual_out' | 'return' | 'correction'

export function adminAdjustStock(variantId: number, changeQty: number, reason: StockMovementReason, note?: string) {
  if (USE_MOCK) return withMock(() => mockStore.adjustStock(variantId, changeQty, reason, note))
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
  if (USE_MOCK) return withMock(() => mockStore.listStockMovements(variantId))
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
  if (USE_MOCK) return withMock(() => mockStore.getReport(period))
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
  if (USE_MOCK) return withMock(() => mockStore.listUsers())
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
  if (USE_MOCK) return withMock(() => mockStore.getProfile())
  return adminFetch<{ profile: AdminProfile; processedOrders: number }>('/admin/profile.php')
}

export function adminUpdateProfile(patch: { name?: string; phone?: string | null; twoFactorEnabled?: boolean }) {
  if (USE_MOCK) return withMock(() => mockStore.updateProfile(patch))
  return adminFetch<Record<string, never>>('/admin/profile.php', { method: 'POST', body: JSON.stringify(patch) })
}

export function adminChangePassword(currentPassword: string, newPassword: string) {
  if (USE_MOCK) return withMock(() => mockStore.changePassword())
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
  if (USE_MOCK) return withMock(() => mockStore.listSessions())
  return adminFetch<{ sessions: AdminSession[] }>('/admin/sessions.php')
}

export function adminRevokeSession(id: number) {
  if (USE_MOCK) return withMock(() => mockStore.revokeSession(id))
  return adminFetch<Record<string, never>>('/admin/sessions.php', { method: 'POST', body: JSON.stringify({ id }) })
}

export interface AdminCourierProvider {
  code: 'steadfast' | 'pathao' | 'redx'
  name: string
  isEnabled: boolean
  hasCredentials: boolean
}

export function adminListCourierProviders() {
  if (USE_MOCK) return withMock(() => mockStore.listCourierProviders())
  return adminFetch<{ providers: AdminCourierProvider[] }>('/admin/courier/providers.php')
}

export function adminSetCourierProviderEnabled(code: string, isEnabled: boolean) {
  if (USE_MOCK) return withMock(() => mockStore.setCourierProviderEnabled(code, isEnabled))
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
  if (USE_MOCK) return withMock(() => mockStore.getCourierConfig())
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
  if (USE_MOCK) return withMock(() => mockStore.updateCourierConfig(patch))
  return adminFetch<Record<string, never>>('/admin/courier/config.php', { method: 'POST', body: JSON.stringify(patch) })
}

export function adminTestCourierConnection() {
  if (USE_MOCK) return withMock(() => mockStore.testCourierConnection())
  return adminFetch<{ message: string }>('/admin/courier/test.php', { method: 'POST' })
}

export function adminSendOrderToCourier(orderId: number) {
  if (USE_MOCK) return withMock(() => mockStore.sendOrderToCourier(orderId))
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
  if (USE_MOCK) return withMock(() => mockStore.listConsignments(limit))
  return adminFetch<{
    consignments: AdminConsignment[]
    summary: { inTransit: number; delivered: number; returned: number; pending: number; deliverySuccessPct: number | null }
  }>(`/admin/courier/consignments.php?limit=${limit}`)
}

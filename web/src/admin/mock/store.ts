/**
 * In-memory admin demo store. Used only when VITE_USE_MOCK=1 (no PHP/MySQL
 * backend reachable — e.g. the public Vercel preview). Every admin/api.ts
 * function has a mirror here with the same signature and response shape, so
 * swapping between mock and the real backend needs no changes anywhere else.
 *
 * State lives for the lifetime of the tab (module-level variables) and
 * resets on reload — nothing here is persisted, by design: it's a demo.
 */
import { stockStatus } from '@/admin/lib/status'

function hoursAgo(h: number): string {
  return new Date(Date.now() - h * 3_600_000).toISOString()
}

export interface MockProduct {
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

export interface MockVariant {
  id: number
  product_id: number
  size_grams: number
  price: number
  stock_qty: number
  min_stock: number
  sku: string
  is_active: number
}

export interface MockOrderItem {
  variant_id: number
  product_name: string
  size_grams: number
  unit_price: number
  qty: number
}

export interface MockOrder {
  id: number
  order_no: string
  customer_name: string
  phone: string
  district: string
  thana: string
  address: string
  note: string | null
  zone_id: string
  subtotal: number
  delivery_fee: number
  total: number
  payment_method: string
  payment_trx_id: string | null
  payment_status: string
  status: string
  courier_ref: string | null
  locale: string
  created_at: string
  items: MockOrderItem[]
  statusLog: Array<{ id: number; status: string; note: string | null; admin_id: number | null; created_at: string }>
}

const products: MockProduct[] = [
  {
    id: 1,
    slug: 'mughal-gold',
    name: 'Mughal Gold',
    category: 'Premium CTC',
    headline_bn: 'প্রতিদিনের চায়ে রাজকীয় স্বাদের ছোঁয়া।',
    headline_en: 'A royal touch to your everyday tea.',
    badge_bn: 'বেস্ট সেলার',
    badge_en: 'Best seller',
    image_url: '/assets/gold.jpg',
    theme_json: JSON.stringify({ tint: '#FBF1D4', accent: '#D9A520' }),
    sort_order: 1,
    is_active: 1,
  },
  {
    id: 2,
    slug: 'mughal-diamond',
    name: 'Mughal Diamond',
    category: 'Fresh CTC Blend',
    headline_bn: 'ঝরঝরে তাজা ব্লেন্ড, প্রতি কাপে স্নিগ্ধতা।',
    headline_en: 'A crisp, fresh blend, soothing in every cup.',
    badge_bn: null,
    badge_en: null,
    image_url: '/assets/diamond.jpg',
    theme_json: JSON.stringify({ tint: '#E3F1F6', accent: '#1E6FA8' }),
    sort_order: 2,
    is_active: 1,
  },
  {
    id: 3,
    slug: 'mughal-silver',
    name: 'Mughal Silver',
    category: 'High Strength CTC',
    headline_bn: 'কড়া লিকারের চা-প্রেমীদের প্রথম পছন্দ।',
    headline_en: "The strong-tea lover's first choice.",
    badge_bn: null,
    badge_en: null,
    image_url: '/assets/silver.jpg',
    theme_json: JSON.stringify({ tint: '#ECEEF2', accent: '#5B6784' }),
    sort_order: 3,
    is_active: 1,
  },
]

const variants: MockVariant[] = [
  { id: 1, product_id: 1, size_grams: 100, price: 105, stock_qty: 120, min_stock: 40, sku: 'MT-G100', is_active: 1 },
  { id: 2, product_id: 1, size_grams: 200, price: 200, stock_qty: 85, min_stock: 30, sku: 'MT-G200', is_active: 1 },
  { id: 3, product_id: 1, size_grams: 500, price: 480, stock_qty: 18, min_stock: 25, sku: 'MT-G500', is_active: 1 },
  { id: 4, product_id: 2, size_grams: 100, price: 115, stock_qty: 64, min_stock: 40, sku: 'MT-D100', is_active: 1 },
  { id: 5, product_id: 2, size_grams: 200, price: 215, stock_qty: 9, min_stock: 30, sku: 'MT-D200', is_active: 1 },
  { id: 6, product_id: 2, size_grams: 500, price: 520, stock_qty: 54, min_stock: 25, sku: 'MT-D500', is_active: 1 },
  { id: 7, product_id: 3, size_grams: 100, price: 55, stock_qty: 0, min_stock: 40, sku: 'MT-S100', is_active: 1 },
  { id: 8, product_id: 3, size_grams: 200, price: 105, stock_qty: 48, min_stock: 30, sku: 'MT-S200', is_active: 1 },
  { id: 9, product_id: 3, size_grams: 500, price: 250, stock_qty: 26, min_stock: 25, sku: 'MT-S500', is_active: 1 },
]

const zones = [
  { id: 'ctg', label_bn: 'চট্টগ্রাম শহর', label_en: 'Chattogram city', fee: 60, sort_order: 1, is_active: 1 },
  { id: 'dhaka', label_bn: 'ঢাকা', label_en: 'Dhaka', fee: 100, sort_order: 2, is_active: 1 },
  { id: 'out', label_bn: 'সারা দেশ (অন্যান্য)', label_en: 'Rest of Bangladesh', fee: 130, sort_order: 3, is_active: 1 },
]

function productName(variantId: number): string {
  const v = variants.find((x) => x.id === variantId)
  const p = v ? products.find((pp) => pp.id === v.product_id) : null
  return p?.name ?? 'Mughal Tea'
}

function variantPrice(variantId: number): number {
  return variants.find((v) => v.id === variantId)?.price ?? 0
}

function variantSize(variantId: number): number {
  return variants.find((v) => v.id === variantId)?.size_grams ?? 0
}

function buildItems(lines: Array<[number, number]>): MockOrderItem[] {
  return lines.map(([variantId, qty]) => ({
    variant_id: variantId,
    product_name: productName(variantId),
    size_grams: variantSize(variantId),
    unit_price: variantPrice(variantId),
    qty,
  }))
}

function sumLines(lines: Array<[number, number]>): number {
  return lines.reduce((sum, [variantId, qty]) => sum + variantPrice(variantId) * qty, 0)
}

interface OrderSeed {
  id: number
  hoursAgo: number
  name: string
  phone: string
  district: string
  thana: string
  zoneId: string
  lines: Array<[number, number]>
  paymentMethod: string
  paymentTrxId: string | null
  paymentStatus: string
  status: string
  courierRef: string | null
}

const orderSeeds: OrderSeed[] = [
  { id: 1, hoursAgo: 100, name: 'আরিফ হোসেন', phone: '01922676767', district: 'বরিশাল', thana: 'বরিশাল সদর', zoneId: 'out', lines: [[7, 6]], paymentMethod: 'cod', paymentTrxId: null, paymentStatus: 'unpaid', status: 'cancelled', courierRef: null },
  { id: 2, hoursAgo: 76, name: 'সুমাইয়া খাতুন', phone: '01888454545', district: 'ঢাকা', thana: 'মিরপুর', zoneId: 'dhaka', lines: [[3, 2]], paymentMethod: 'bkash', paymentTrxId: 'BK99Z3K1', paymentStatus: 'paid', status: 'delivered', courierRef: 'SF-84690771' },
  { id: 3, hoursAgo: 58, name: 'তানভীর আহমেদ', phone: '01733909090', district: 'রাজশাহী', thana: 'বোয়ালিয়া', zoneId: 'out', lines: [[4, 5]], paymentMethod: 'cod', paymentTrxId: null, paymentStatus: 'unpaid', status: 'shipped', courierRef: 'SF-84711558' },
  { id: 4, hoursAgo: 32, name: 'নুসরাত জাহান', phone: '01622343434', district: 'খুলনা', thana: 'খুলনা সদর', zoneId: 'out', lines: [[3, 1], [8, 1]], paymentMethod: 'cod', paymentTrxId: null, paymentStatus: 'unpaid', status: 'confirmed', courierRef: null },
  { id: 5, hoursAgo: 30, name: 'মোঃ ইমরান', phone: '01555121212', district: 'চট্টগ্রাম', thana: 'পাঁচলাইশ', zoneId: 'ctg', lines: [[2, 3]], paymentMethod: 'nagad', paymentTrxId: 'NGD55X2', paymentStatus: 'paid', status: 'delivered', courierRef: 'SF-84719204' },
  { id: 6, hoursAgo: 14, name: 'সাইফুল ইসলাম', phone: '01913889900', district: 'সিলেট', thana: 'সিলেট সদর', zoneId: 'out', lines: [[9, 4]], paymentMethod: 'cod', paymentTrxId: null, paymentStatus: 'unpaid', status: 'shipped', courierRef: 'SF-84721936' },
  { id: 7, hoursAgo: 4, name: 'ফারজানা আক্তার', phone: '01812556677', district: 'ঢাকা', thana: 'ধানমন্ডি', zoneId: 'dhaka', lines: [[6, 2]], paymentMethod: 'bkash', paymentTrxId: '8N7K3PQ', paymentStatus: 'pending_verification', status: 'confirmed', courierRef: null },
  { id: 8, hoursAgo: 0.5, name: 'রাকিব হাসান', phone: '01711223344', district: 'চট্টগ্রাম', thana: 'পাঁচলাইশ', zoneId: 'ctg', lines: [[3, 1], [5, 2]], paymentMethod: 'cod', paymentTrxId: null, paymentStatus: 'unpaid', status: 'pending', courierRef: null },
]

function zoneFee(zoneId: string): number {
  return zones.find((z) => z.id === zoneId)?.fee ?? 0
}

const orders: MockOrder[] = orderSeeds.map((seed) => {
  const subtotal = sumLines(seed.lines)
  const delivery = zoneFee(seed.zoneId)
  const createdAt = hoursAgo(seed.hoursAgo)
  const statusLog: MockOrder['statusLog'] = [{ id: seed.id * 10, status: 'pending', note: null, admin_id: null, created_at: createdAt }]
  if (seed.status !== 'pending') {
    statusLog.push({ id: seed.id * 10 + 1, status: seed.status, note: seed.courierRef ? `Steadfast — ${seed.courierRef}` : null, admin_id: 1, created_at: createdAt })
  }
  return {
    id: seed.id,
    order_no: `MT-26-0001${20 + seed.id}`,
    customer_name: seed.name,
    phone: seed.phone,
    district: seed.district,
    thana: seed.thana,
    address: `বাসা/হোল্ডিং, ${seed.thana}`,
    note: null,
    zone_id: seed.zoneId,
    subtotal,
    delivery_fee: delivery,
    total: subtotal + delivery,
    payment_method: seed.paymentMethod,
    payment_trx_id: seed.paymentTrxId,
    payment_status: seed.paymentStatus,
    status: seed.status,
    courier_ref: seed.courierRef,
    locale: 'bn',
    created_at: createdAt,
    items: buildItems(seed.lines),
    statusLog,
  }
})

// Stock movements: derived once so each variant's running balance is internally
// consistent (initial stock-in + order-driven decrements == current stock_qty).
interface StockMovement {
  id: number
  variant_id: number
  change_qty: number
  reason: 'stock_in' | 'manual_out' | 'return' | 'correction' | 'order'
  note: string | null
  balance_after: number
  created_at: string
}

const stockMovements: StockMovement[] = []
let movementSeq = 1

for (const variant of variants) {
  const soldLines = orders
    .flatMap((o) => o.items.filter((it) => it.variant_id === variant.id).map((it) => ({ qty: it.qty, order: o })))
    .sort((a, b) => new Date(a.order.created_at).getTime() - new Date(b.order.created_at).getTime())

  const totalSold = soldLines.reduce((sum, l) => sum + l.qty, 0)
  let balance = variant.stock_qty + totalSold

  stockMovements.push({
    id: movementSeq++,
    variant_id: variant.id,
    change_qty: balance,
    reason: 'stock_in',
    note: 'প্রাথমিক স্টক',
    balance_after: balance,
    created_at: hoursAgo(120),
  })

  for (const line of soldLines) {
    balance -= line.qty
    stockMovements.push({
      id: movementSeq++,
      variant_id: variant.id,
      change_qty: -line.qty,
      reason: 'order',
      note: `অর্ডার ${line.order.order_no}`,
      balance_after: balance,
      created_at: line.order.created_at,
    })
  }
}

const settings: Record<string, string> = {
  free_delivery_threshold: '1500',
  whatsapp_number: '8801322551100',
  hotline: '+8801322551100',
  bkash_number: '01711000111',
  nagad_number: '01711000222',
  order_prefix: 'MT',
  default_min_stock: '30',
  notify_low_stock_sms: '1',
  brand_name: 'Mughal Tea',
  store_address: 'কাউছার মোল্লা কলোনি, ইস্পাহানি গোডাউন, পাহাড়তলী, চট্টগ্রাম',
  cod_enabled: '1',
  bkash_enabled: '1',
  nagad_enabled: '1',
  card_enabled: '0',
  notify_new_order: '1',
  notify_daily_summary: '0',
}

const users = [
  { id: 1, email: 'admin@mughaltea.com', name: 'Mughal Admin', role: 'owner' as const, last_login_at: hoursAgo(0), created_at: hoursAgo(24 * 30 * 14) },
  { id: 2, email: 'orders@mughaltea.com', name: 'স্টাফ — অর্ডার ডেস্ক', role: 'staff' as const, last_login_at: hoursAgo(20), created_at: hoursAgo(24 * 30 * 6) },
]

const blockedPhones: Array<{ phone: string; reason: string | null; created_at: string }> = []

const courierProviders = [
  { code: 'steadfast' as const, name: 'Steadfast (Packzy)', isEnabled: true, hasCredentials: true },
  { code: 'pathao' as const, name: 'Pathao Courier', isEnabled: false, hasCredentials: false },
  { code: 'redx' as const, name: 'RedX', isEnabled: false, hasCredentials: false },
]

const courierConfig = {
  apiKeyMasked: 'sf_live_••••••••••••3f9a',
  apiSecretMasked: '••••••••••••••••••••',
  webhookPath: '/api/courier/webhook.php?token=demo00000000000000000000',
  pickupAddress: settings.store_address,
  autoSend: true,
  collectCod: true,
  trackingSms: true,
}

const profile: { id: number; email: string; name: string; phone: string | null; role: 'owner' | 'staff'; twoFactorEnabled: boolean; createdAt: string } = {
  id: 1,
  email: 'admin@mughaltea.com',
  name: 'Mughal Admin',
  phone: '01322551100',
  role: 'owner',
  twoFactorEnabled: false,
  createdAt: hoursAgo(24 * 30 * 14),
}

const sessions = [
  { id: 1, deviceLabel: 'Chrome · Windows', ipAddress: '103.x.x.x', createdAt: hoursAgo(0), revoked: false, isCurrent: true },
  { id: 2, deviceLabel: 'Safari · iPhone', ipAddress: '103.x.x.x', createdAt: hoursAgo(28), revoked: true, isCurrent: false },
  { id: 3, deviceLabel: 'Chrome · Android', ipAddress: '103.x.x.x', createdAt: hoursAgo(90), revoked: true, isCurrent: false },
]

// ---------- derived views (mirror the PHP endpoints' logic) ----------

function fmtOrderRow(o: MockOrder) {
  return {
    id: o.id,
    order_no: o.order_no,
    customer_name: o.customer_name,
    phone: o.phone,
    district: o.district,
    total: String(o.total),
    payment_method: o.payment_method,
    payment_status: o.payment_status,
    status: o.status,
    courier_ref: o.courier_ref,
    items_summary: o.items.map((it) => `${it.product_name} ${it.size_grams}g ×${it.qty}`).join(' · '),
    created_at: o.created_at,
  }
}

export const mockStore = {
  login(email: string) {
    return { admin: { id: profile.id, email: email || profile.email, name: profile.name, role: profile.role }, csrfToken: 'mock-csrf-token' }
  },

  listOrders(params: Record<string, string>) {
    let rows = [...orders].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    if (params.status) rows = rows.filter((o) => o.status === params.status)
    if (params.search) {
      const q = params.search.toLowerCase()
      rows = rows.filter((o) => o.order_no.toLowerCase().includes(q) || o.phone.includes(q) || o.customer_name.toLowerCase().includes(q))
    }
    return { orders: rows.map(fmtOrderRow), page: 1, perPage: 25, total: rows.length }
  },

  orderStatusCounts() {
    const counts: Record<string, number> = { pending: 0, confirmed: 0, shipped: 0, delivered: 0, cancelled: 0, returned: 0 }
    for (const o of orders) counts[o.status] = (counts[o.status] ?? 0) + 1
    return { total: orders.length, counts }
  },

  getOrder(id: number) {
    const o = orders.find((x) => x.id === id)
    if (!o) throw new Error('Order not found')
    return {
      order: {
        id: o.id,
        order_no: o.order_no,
        customer_name: o.customer_name,
        phone: o.phone,
        district: o.district,
        thana: o.thana,
        address: o.address,
        note: o.note,
        zone_id: o.zone_id,
        subtotal: String(o.subtotal),
        delivery_fee: String(o.delivery_fee),
        total: String(o.total),
        payment_method: o.payment_method,
        payment_trx_id: o.payment_trx_id,
        payment_status: o.payment_status,
        status: o.status,
        courier_ref: o.courier_ref,
        locale: o.locale,
        created_at: o.created_at,
      },
      items: o.items.map((it, i) => ({
        id: o.id * 100 + i,
        product_name: it.product_name,
        size_grams: it.size_grams,
        unit_price: String(it.unit_price),
        qty: it.qty,
        line_total: String(it.unit_price * it.qty),
      })),
      statusLog: o.statusLog,
    }
  },

  updateOrder(id: number, patch: { status?: string; paymentStatus?: string; courierRef?: string | null; note?: string }) {
    const o = orders.find((x) => x.id === id)
    if (!o) throw new Error('Order not found')
    if (patch.status) {
      o.status = patch.status
      o.statusLog.push({ id: Date.now(), status: patch.status, note: patch.note ?? null, admin_id: 1, created_at: new Date().toISOString() })
    }
    if (patch.paymentStatus) o.payment_status = patch.paymentStatus
    if (patch.courierRef !== undefined) o.courier_ref = patch.courierRef
    return {}
  },

  listProducts() {
    return { products }
  },

  updateProduct(id: number, patch: Record<string, unknown>) {
    const p = products.find((x) => x.id === id)
    if (!p) throw new Error('Not found')
    if (typeof patch.name === 'string') p.name = patch.name
    if (typeof patch.category === 'string') p.category = patch.category
    if (typeof patch.headlineBn === 'string') p.headline_bn = patch.headlineBn
    if (patch.badgeBn !== undefined) p.badge_bn = patch.badgeBn as string | null
    if (patch.isActive !== undefined) p.is_active = patch.isActive ? 1 : 0
    return {}
  },

  listVariants() {
    return { variants: variants.map((v) => ({ id: v.id, product_id: v.product_id, size_grams: v.size_grams, price: String(v.price), stock_qty: v.stock_qty, is_active: v.is_active })) }
  },

  updateVariant(id: number, patch: { price?: number; stockQty?: number | null; isActive?: boolean }) {
    const v = variants.find((x) => x.id === id)
    if (!v) throw new Error('Not found')
    if (patch.price !== undefined) v.price = patch.price
    if (patch.stockQty !== undefined && patch.stockQty !== null) v.stock_qty = patch.stockQty
    if (patch.isActive !== undefined) v.is_active = patch.isActive ? 1 : 0
    return {}
  },

  listZones() {
    return { zones: zones.map((z) => ({ ...z, fee: String(z.fee) })) }
  },

  updateZone(id: string, patch: { fee?: number; labelBn?: string; labelEn?: string; isActive?: boolean }) {
    const z = zones.find((x) => x.id === id)
    if (!z) throw new Error('Not found')
    if (patch.fee !== undefined) z.fee = patch.fee
    if (patch.labelBn) z.label_bn = patch.labelBn
    if (patch.labelEn) z.label_en = patch.labelEn
    return {}
  },

  getSettings() {
    return { settings: { ...settings } }
  },

  updateSettings(patch: Record<string, string>) {
    Object.assign(settings, patch)
    return {}
  },

  listBlockedPhones() {
    return { phones: [...blockedPhones].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()) }
  },

  blockPhone(phone: string, reason?: string) {
    if (!blockedPhones.some((p) => p.phone === phone)) {
      blockedPhones.push({ phone, reason: reason ?? null, created_at: new Date().toISOString() })
    }
    return {}
  },

  unblockPhone(phone: string) {
    const idx = blockedPhones.findIndex((p) => p.phone === phone)
    if (idx >= 0) blockedPhones.splice(idx, 1)
    return {}
  },

  getBadges() {
    const pendingOrders = orders.filter((o) => o.status === 'pending').length
    const lowStock = variants.filter((v) => stockStatus(v.stock_qty, v.min_stock) !== 'ok').length
    return { pendingOrders, lowStock }
  },

  getStats() {
    const today = new Date()
    const isSameDay = (iso: string, d: Date) => new Date(iso).toDateString() === d.toDateString()
    const yesterday = new Date(today.getTime() - 86_400_000)

    const todayOrders = orders.filter((o) => isSameDay(o.created_at, today))
    const yesterdayOrders = orders.filter((o) => isSameDay(o.created_at, yesterday))
    const sumSales = (list: MockOrder[]) => list.filter((o) => !['cancelled', 'returned'].includes(o.status)).reduce((s, o) => s + o.total, 0)

    const lowStockVariants = variants.filter((v) => stockStatus(v.stock_qty, v.min_stock) !== 'ok')
    const trend: Array<{ date: string; value: number }> = []
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today.getTime() - i * 86_400_000)
      const value = sumSales(orders.filter((o) => isSameDay(o.created_at, d)))
      trend.push({ date: d.toISOString().slice(0, 10), value })
    }

    const recentOrders = [...orders]
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      .slice(0, 5)
      .map((o) => ({ order_no: o.order_no, customer_name: o.customer_name, district: o.district, total: String(o.total), status: o.status, created_at: o.created_at }))

    const shareByProduct = products.map((p) => ({
      productName: p.name,
      revenue: orders
        .filter((o) => !['cancelled', 'returned'].includes(o.status))
        .flatMap((o) => o.items)
        .filter((it) => productName(variants.find((v) => v.product_id === p.id && v.size_grams === it.size_grams)?.id ?? -1) === p.name)
        .reduce((s, it) => s + it.unit_price * it.qty, 0),
    }))

    const consignments = this.listConsignments(100).consignments
    const courier = {
      inTransit: consignments.filter((c) => c.status === 'in_transit').length,
      delivered: consignments.filter((c) => c.status === 'delivered').length,
      returned: 0,
    }

    return {
      today: {
        orders: todayOrders.length,
        sales: sumSales(todayOrders),
        ordersChangePct: yesterdayOrders.length > 0 ? Math.round(((todayOrders.length - yesterdayOrders.length) / yesterdayOrders.length) * 100) : null,
        salesChangePct: sumSales(yesterdayOrders) > 0 ? Math.round(((sumSales(todayOrders) - sumSales(yesterdayOrders)) / sumSales(yesterdayOrders)) * 100) : null,
      },
      pendingOrders: orders.filter((o) => o.status === 'pending').length,
      lowStockCount: lowStockVariants.length,
      lowStockItems: lowStockVariants.map((v) => ({ variantId: v.id, productName: productName(v.id), sizeGrams: v.size_grams, stockQty: v.stock_qty, minStock: v.min_stock })),
      trend,
      recentOrders,
      productShare: shareByProduct,
      courier,
    }
  },

  listInventory() {
    return {
      variants: variants.map((v) => ({
        id: v.id,
        product_id: v.product_id,
        product_name: productName(v.id),
        size_grams: v.size_grams,
        sku: v.sku,
        price: String(v.price),
        stock_qty: v.stock_qty,
        min_stock: v.min_stock,
        is_active: v.is_active,
      })),
    }
  },

  adjustStock(variantId: number, changeQty: number, reason: string, note?: string) {
    const v = variants.find((x) => x.id === variantId)
    if (!v) throw new Error('Variant not found')
    const next = v.stock_qty + changeQty
    if (next < 0) throw new Error('Resulting stock cannot be negative')
    v.stock_qty = next
    stockMovements.unshift({
      id: movementSeq++,
      variant_id: variantId,
      change_qty: changeQty,
      reason: reason as StockMovement['reason'],
      note: note ?? null,
      balance_after: next,
      created_at: new Date().toISOString(),
    })
    return { stockQty: next }
  },

  listStockMovements(variantId: number) {
    return {
      movements: stockMovements
        .filter((m) => m.variant_id === variantId)
        .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
        .slice(0, 50)
        .map((m) => ({ id: m.id, change_qty: m.change_qty, reason: m.reason, note: m.note, balance_after: m.balance_after, created_at: m.created_at })),
    }
  },

  getReport(period: '7d' | '30d' | 'year') {
    const days = period === '7d' ? 7 : period === '30d' ? 30 : 365
    const now = new Date()
    const cutoff = new Date(now.getTime() - days * 86_400_000)
    const inRange = orders.filter((o) => new Date(o.created_at) >= cutoff)
    const sellable = inRange.filter((o) => !['cancelled', 'returned'].includes(o.status))
    const revenue = sellable.reduce((s, o) => s + o.total, 0)
    const delivered = inRange.filter((o) => o.status === 'delivered').length
    const lost = inRange.filter((o) => ['cancelled', 'returned'].includes(o.status)).length
    const successBase = delivered + lost

    const barCount = period === '7d' ? 7 : period === '30d' ? 5 : 12
    const bars = []
    for (let i = barCount - 1; i >= 0; i--) {
      const bucketDays = period === '7d' ? 1 : period === '30d' ? 7 : 30
      const end = new Date(now.getTime() - i * bucketDays * 86_400_000)
      const start = new Date(end.getTime() - bucketDays * 86_400_000)
      const value = sellable.filter((o) => new Date(o.created_at) >= start && new Date(o.created_at) < end).reduce((s, o) => s + o.total, 0)
      bars.push({ label: end.toLocaleDateString('en-US', { day: 'numeric', month: 'short' }), value })
    }

    const topProducts = products.map((p) => {
      const lines = sellable.flatMap((o) => o.items).filter((it) => productName(variants.find((v) => v.product_id === p.id && v.size_grams === it.size_grams)?.id ?? -1) === p.name)
      return { productName: p.name, revenue: lines.reduce((s, it) => s + it.unit_price * it.qty, 0), packs: lines.reduce((s, it) => s + it.qty, 0) }
    })

    const zoneCounts = zones.map((z) => ({ label: z.label_bn, n: inRange.filter((o) => o.zone_id === z.id).length }))
    const zoneTotal = zoneCounts.reduce((s, z) => s + z.n, 0) || 1
    const paymentCounts = ['cod', 'bkash', 'nagad', 'card'].map((m) => ({ method: m, n: inRange.filter((o) => o.payment_method === m).length })).filter((p) => p.n > 0)
    const paymentTotal = paymentCounts.reduce((s, p) => s + p.n, 0) || 1

    const summaryDays = Math.min(days, 14)
    const dailySummary = []
    for (let i = 0; i < summaryDays; i++) {
      const d = new Date(now.getTime() - i * 86_400_000)
      const dayOrders = inRange.filter((o) => new Date(o.created_at).toDateString() === d.toDateString())
      if (dayOrders.length === 0) continue
      dailySummary.push({
        date: d.toISOString().slice(0, 10),
        orders: dayOrders.length,
        sales: dayOrders.filter((o) => !['cancelled', 'returned'].includes(o.status)).reduce((s, o) => s + o.total, 0),
        delivered: dayOrders.filter((o) => o.status === 'delivered').length,
      })
    }

    return {
      period,
      kpis: {
        revenue,
        revenueChangePct: null,
        orders: inRange.length,
        deliveredOrders: delivered,
        aov: inRange.length > 0 ? Math.round(revenue / Math.max(1, inRange.length - lost)) : 0,
        deliverySuccessPct: successBase > 0 ? Math.round((delivered / successBase) * 100) : null,
      },
      bars,
      topProducts,
      zoneBreakdown: zoneCounts.map((z) => ({ label: z.label, pct: Math.round((z.n / zoneTotal) * 100) })),
      paymentBreakdown: paymentCounts.map((p) => ({ method: p.method, pct: Math.round((p.n / paymentTotal) * 100) })),
      dailySummary,
    }
  },

  listUsers() {
    return { users }
  },

  getProfile() {
    const processedOrders = orders.filter((o) => ['confirmed', 'shipped', 'delivered'].includes(o.status)).length
    return { profile, processedOrders }
  },

  updateProfile(patch: { name?: string; phone?: string | null; twoFactorEnabled?: boolean }) {
    if (patch.name) profile.name = patch.name
    if (patch.phone !== undefined) profile.phone = patch.phone
    if (patch.twoFactorEnabled !== undefined) profile.twoFactorEnabled = patch.twoFactorEnabled
    return {}
  },

  changePassword() {
    return {}
  },

  listSessions() {
    return { sessions: [...sessions].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()) }
  },

  revokeSession(id: number) {
    const s = sessions.find((x) => x.id === id)
    if (s) s.revoked = true
    return {}
  },

  listCourierProviders() {
    return { providers: courierProviders }
  },

  setCourierProviderEnabled(code: string, isEnabled: boolean) {
    const p = courierProviders.find((x) => x.code === code)
    if (p) p.isEnabled = isEnabled
    return {}
  },

  getCourierConfig() {
    return { config: courierConfig }
  },

  updateCourierConfig(patch: { apiKey?: string; apiSecret?: string; pickupAddress?: string; autoSend?: boolean; collectCod?: boolean; trackingSms?: boolean }) {
    if (patch.apiKey) courierConfig.apiKeyMasked = `${'•'.repeat(12)}${patch.apiKey.slice(-4)}`
    if (patch.apiSecret) courierConfig.apiSecretMasked = `${'•'.repeat(12)}${patch.apiSecret.slice(-4)}`
    if (patch.pickupAddress !== undefined) courierConfig.pickupAddress = patch.pickupAddress
    if (patch.autoSend !== undefined) courierConfig.autoSend = patch.autoSend
    if (patch.collectCod !== undefined) courierConfig.collectCod = patch.collectCod
    if (patch.trackingSms !== undefined) courierConfig.trackingSms = patch.trackingSms
    return {}
  },

  testCourierConnection() {
    return { message: 'Steadfast — সংযোগ সফল ✓ (ডেমো মোড)' }
  },

  sendOrderToCourier(orderId: number) {
    const o = orders.find((x) => x.id === orderId)
    if (!o) throw new Error('Order not found')
    if (o.status !== 'confirmed') throw new Error('Only confirmed orders can be sent to courier')
    const trackingCode = `SF-8${4_700_000 + Math.floor(Math.random() * 99_999)}`
    o.status = 'shipped'
    o.courier_ref = trackingCode
    o.statusLog.push({ id: Date.now(), status: 'shipped', note: `Steadfast — ${trackingCode}`, admin_id: 1, created_at: new Date().toISOString() })
    return { trackingCode }
  },

  listConsignments(limit = 10) {
    const statusMap: Record<string, 'in_transit' | 'delivered'> = { shipped: 'in_transit', delivered: 'delivered' }
    const rows = orders
      .filter((o) => o.courier_ref && (o.status === 'shipped' || o.status === 'delivered'))
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      .slice(0, limit)
      .map((o, i) => ({
        id: i + 1,
        trackingCode: o.courier_ref as string,
        orderNo: o.order_no,
        status: statusMap[o.status] ?? 'pending',
        codAmount: o.payment_method === 'cod' ? o.total : 0,
        paymentMethod: o.payment_method,
        paymentStatus: o.payment_status,
        createdAt: o.created_at,
      }))

    const delivered = rows.filter((r) => r.status === 'delivered').length
    const inTransit = rows.filter((r) => r.status === 'in_transit').length
    const returned = 0
    const base = delivered + returned

    return {
      consignments: rows,
      summary: { inTransit, delivered, returned, pending: 0, deliverySuccessPct: base > 0 ? Math.round((delivered / base) * 100) : null },
    }
  },
}

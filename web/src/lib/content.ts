import raw from '@data/content.json'

export interface Localized {
  bn: string
  en: string
}

export interface NavLink {
  href: string
  label: Localized
}

export interface ProductVariantPrices {
  '100': number
  '200': number
  '500': number
}

export interface ProductTheme {
  tint: string
  body: string
  seal: string
  ink: string
  accent: string
  chip: string
}

export interface ProductFeatureBenefit {
  title: Localized
  text: Localized
}

export interface ProductSpecs {
  teaCategory: Localized
  mainAppeal: Localized
  suitability: Localized
  usage: Localized
  packaging: Localized
}

export interface Product {
  id: string
  slug: string
  name: string
  sort: number
  subtitle: Localized
  category: string
  catLabel: string
  badge: Localized
  headline: Localized
  tagline: Localized
  intro: Localized[]
  cardFeatures: Localized[]
  features: Localized[]
  benefits: ProductFeatureBenefit[]
  specs: ProductSpecs
  compare: {
    teaCategory: string
    mainAppeal: Localized
    suitability: Localized
    packaging: string
  }
  image: string
  theme: ProductTheme
  prices: ProductVariantPrices
}

export interface DeliveryZone {
  id: string
  fee: number
  label: Localized
}

export interface PaymentMethod {
  id: string
  label: Localized
  enabledPhase1: boolean
  mode?: string
}

export interface Content {
  brand: Record<string, unknown>
  contact: Record<string, unknown>
  commerce: {
    currency: string
    currencySymbol: string
    freeDeliveryThreshold: number
    packSizes: number[]
    defaultSize: number
    zones: DeliveryZone[]
    zoneFeesAreSample: boolean
    payments: PaymentMethod[]
    districts: [string, string, string][]
  }
  i18n: Record<string, unknown>
  announcement: Localized[]
  nav: {
    landing: NavLink[]
    product: NavLink[]
    cart: Localized
  }
  hero: Record<string, unknown>
  trust: Array<{ icon: string; title: Localized; sub: Localized }>
  productsSection: Record<string, unknown>
  ui: Record<string, Localized>
  compareSection: Record<string, unknown>
  brandSection: Record<string, unknown>
  facilitySection: Record<string, unknown>
  whySection: Record<string, unknown>
  checkout: Record<string, unknown>
  dealerCta: Record<string, unknown>
  productPage: Record<string, unknown>
  footer: Record<string, unknown>
  seo: Record<string, unknown>
  icons: Record<string, string>
  products: Product[]
}

export const content = raw as unknown as Content

export function getProductBySlug(slug: string): Product | undefined {
  return content.products.find((p) => p.slug === slug)
}

export function getProductsSorted(): Product[] {
  return [...content.products].sort((a, b) => a.sort - b.sort)
}

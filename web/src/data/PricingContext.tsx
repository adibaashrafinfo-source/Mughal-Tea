import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { content, type DeliveryZone } from '@/lib/content'
import { USE_MOCK, fetchCatalog, fetchZones } from '@/lib/api'
import type { PackSize } from '@/cart/types'

interface VariantInfo {
  variantId: number | null
  price: number
  inStock: boolean
}

interface PricingContextValue {
  loading: boolean
  getVariant: (productId: string, size: PackSize) => VariantInfo
  zones: DeliveryZone[]
  freeDeliveryThreshold: number
  payments: { bkash: string | null; nagad: string | null }
}

function mockVariants(): Map<string, VariantInfo> {
  const map = new Map<string, VariantInfo>()
  for (const product of content.products) {
    for (const size of content.commerce.packSizes as PackSize[]) {
      map.set(`${product.id}-${size}`, {
        variantId: null,
        price: product.prices[String(size) as '100' | '200' | '500'],
        inStock: true,
      })
    }
  }
  return map
}

const PricingContext = createContext<PricingContextValue | null>(null)

export function PricingProvider({ children }: { children: ReactNode }) {
  const [variants, setVariants] = useState<Map<string, VariantInfo>>(() => mockVariants())
  const [zones, setZones] = useState<DeliveryZone[]>(content.commerce.zones)
  const [freeDeliveryThreshold, setFreeDeliveryThreshold] = useState(content.commerce.freeDeliveryThreshold)
  const [payments, setPayments] = useState<{ bkash: string | null; nagad: string | null }>({ bkash: null, nagad: null })
  const [loading, setLoading] = useState(!USE_MOCK)

  useEffect(() => {
    if (USE_MOCK) return

    let cancelled = false
    ;(async () => {
      try {
        const [catalog, zonesRes] = await Promise.all([fetchCatalog(), fetchZones()])
        if (cancelled) return

        const map = new Map<string, VariantInfo>()
        for (const product of catalog.products) {
          const localProduct = content.products.find((p) => p.slug === product.slug)
          if (!localProduct) continue
          for (const variant of product.variants) {
            map.set(`${localProduct.id}-${variant.sizeGrams}`, {
              variantId: variant.id,
              price: variant.price,
              inStock: variant.inStock,
            })
          }
        }
        setVariants(map)
        setZones(zonesRes.zones)
        setFreeDeliveryThreshold(zonesRes.freeDeliveryThreshold)
        setPayments(zonesRes.payments)
      } catch {
        // Backend unreachable — keep the mock/static fallback already in state
        // so the storefront still renders with content.json prices.
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()

    return () => {
      cancelled = true
    }
  }, [])

  const value = useMemo<PricingContextValue>(
    () => ({
      loading,
      getVariant: (productId, size) =>
        variants.get(`${productId}-${size}`) ?? { variantId: null, price: 0, inStock: true },
      zones,
      freeDeliveryThreshold,
      payments,
    }),
    [loading, variants, zones, freeDeliveryThreshold, payments],
  )

  return <PricingContext.Provider value={value}>{children}</PricingContext.Provider>
}

export function usePricing(): PricingContextValue {
  const ctx = useContext(PricingContext)
  if (!ctx) throw new Error('usePricing must be used within PricingProvider')
  return ctx
}

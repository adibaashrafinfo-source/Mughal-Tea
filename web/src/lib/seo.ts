import { content, type Product } from '@/lib/content'
import type { Locale } from '@/i18n/types'

// TODO: replace with the client's real domain before go-live (not supplied in the handoff).
export const SITE_URL = 'https://mughaltea.com'

export function canonicalUrl(path: string): string {
  return `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`
}

export function organizationJsonLd() {
  const contact = content.contact as { address: { bn: string; en: string }; hotline: string }
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Mughal Tea',
    url: SITE_URL,
    logo: canonicalUrl(content.brand.logo as string),
    telephone: contact.hotline,
    address: {
      '@type': 'PostalAddress',
      streetAddress: contact.address.en,
      addressLocality: 'Chattogram',
      addressCountry: 'BD',
    },
  }
}

export function localBusinessJsonLd() {
  const contact = content.contact as { address: { bn: string; en: string }; hotline: string }
  return {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: 'Mughal Tea',
    image: canonicalUrl(content.brand.logo as string),
    telephone: contact.hotline,
    address: {
      '@type': 'PostalAddress',
      streetAddress: contact.address.en,
      addressLocality: 'Chattogram',
      addressCountry: 'BD',
    },
  }
}

export function productJsonLd(product: Product, locale: Locale) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.headline[locale],
    image: canonicalUrl(product.image),
    brand: { '@type': 'Brand', name: 'Mughal Tea' },
    offers: (['100', '200', '500'] as const).map((size) => ({
      '@type': 'Offer',
      priceCurrency: content.commerce.currency,
      price: product.prices[size].toFixed(2),
      availability: 'https://schema.org/InStock',
      url: canonicalUrl(`/product/${product.slug}`),
    })),
  }
}

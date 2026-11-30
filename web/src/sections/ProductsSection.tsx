import { content, getProductsSorted, type Localized } from '@/lib/content'
import { useLocale } from '@/i18n/LocaleContext'
import ProductCard from '@/components/ProductCard'

export default function ProductsSection() {
  const { t } = useLocale()
  const section = content.productsSection as { eyebrow: Localized; title: Localized; sub: Localized }
  const products = getProductsSorted()

  return (
    <section id="products" style={{ padding: '96px 24px 88px', background: '#FBF7EC' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ color: '#8A6200', fontWeight: 700, fontSize: 16, letterSpacing: '.1em' }}>{t(section.eyebrow)}</div>
          <h2 style={{ fontFamily: "'Noto Serif Bengali',serif", fontWeight: 800, fontSize: 44, lineHeight: 1.3, margin: '12px 0 0', color: '#0B1E4A' }}>
            {t(section.title)}
          </h2>
          <p style={{ fontSize: 18, color: '#5B6784', margin: '14px auto 0', maxWidth: 560, lineHeight: 1.7 }}>{t(section.sub)}</p>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 28, marginTop: 56 }}>
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </section>
  )
}

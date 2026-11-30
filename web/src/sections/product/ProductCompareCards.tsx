import { Link } from 'react-router-dom'
import { content, getProductsSorted, type Localized, type Product } from '@/lib/content'
import { useLocale } from '@/i18n/LocaleContext'

interface ProductCompareCardsProps {
  product: Product
}

export default function ProductCompareCards({ product }: ProductCompareCardsProps) {
  const { t } = useLocale()
  const section = content.compareSection as { productPageEyebrow: Localized; productPageTitle: Localized; rows: Record<string, Localized> }
  const products = getProductsSorted()

  return (
    <section id="compare" style={{ padding: '88px 24px', background: '#fff', borderTop: '1px solid #EDE5CC' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ color: '#8A6200', fontWeight: 700, fontSize: 15, letterSpacing: '.1em' }}>{t(section.productPageEyebrow)}</div>
          <h2 style={{ fontFamily: "'Noto Serif Bengali',serif", fontWeight: 800, fontSize: 38, lineHeight: 1.3, margin: '10px 0 0', color: '#0B1E4A' }}>
            {t(section.productPageTitle)}
          </h2>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 22, marginTop: 44 }}>
          {products.map((p) => {
            const isCurrent = p.id === product.id
            return (
              <div
                key={p.id}
                style={{
                  flex: '1 1 320px',
                  minWidth: 0,
                  borderRadius: 26,
                  padding: 28,
                  background: p.theme.tint,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 12,
                  border: isCurrent ? '2px solid #D9A520' : '1px solid #EDE5CC',
                  boxShadow: isCurrent ? '0 18px 40px rgba(217,165,32,.25)' : undefined,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                  <span style={{ fontFamily: "'Playfair Display',serif", fontStyle: 'italic', fontWeight: 700, fontSize: 28, color: '#0B1E4A' }}>
                    {p.name.replace('Mughal ', '')}
                  </span>
                  <span
                    style={{
                      fontSize: 13,
                      fontWeight: 700,
                      color: '#0B1E4A',
                      background: '#F2CF63',
                      borderRadius: 999,
                      padding: '4px 12px',
                      visibility: isCurrent ? 'visible' : 'hidden',
                    }}
                  >
                    {t(content.ui.viewing)}
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, fontSize: 16, borderBottom: '1px solid rgba(11,30,74,.14)', paddingBottom: 10 }}>
                  <span style={{ color: '#5B6784' }}>{t(section.rows.teaCategory)}</span>
                  <span style={{ fontWeight: 600, textAlign: 'right' }}>{p.compare.teaCategory}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, fontSize: 16, borderBottom: '1px solid rgba(11,30,74,.14)', paddingBottom: 10 }}>
                  <span style={{ color: '#5B6784' }}>{t(section.rows.mainAppeal)}</span>
                  <span style={{ fontWeight: 600, textAlign: 'right' }}>{t(p.compare.mainAppeal)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, fontSize: 16, borderBottom: '1px solid rgba(11,30,74,.14)', paddingBottom: 10 }}>
                  <span style={{ color: '#5B6784' }}>{t(section.rows.suitability)}</span>
                  <span style={{ fontWeight: 600, textAlign: 'right' }}>{t(p.compare.suitability)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, fontSize: 16 }}>
                  <span style={{ color: '#5B6784' }}>{t(section.rows.packaging)}</span>
                  <span style={{ fontWeight: 600, textAlign: 'right' }}>{p.compare.packaging}</span>
                </div>
                <Link
                  to={`/product/${p.slug}`}
                  style={{
                    marginTop: 8,
                    minHeight: 50,
                    borderRadius: 14,
                    border: '1.5px solid #0B1E4A',
                    background: '#fff',
                    color: '#0B1E4A',
                    fontWeight: 700,
                    fontSize: 16,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {t(content.ui.viewProduct, { name: p.name })}
                </Link>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

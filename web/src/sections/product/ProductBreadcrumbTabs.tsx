import { Link } from 'react-router-dom'
import { content, getProductsSorted, type Product } from '@/lib/content'
import { useLocale } from '@/i18n/LocaleContext'

interface ProductBreadcrumbTabsProps {
  product: Product
}

export default function ProductBreadcrumbTabs({ product }: ProductBreadcrumbTabsProps) {
  const { t } = useLocale()
  const products = getProductsSorted()

  return (
    <section style={{ maxWidth: 1200, margin: '0 auto', padding: '28px 24px 0', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
      <div style={{ fontSize: 15, color: '#5B6784', display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <Link to="/" style={{ textDecoration: 'underline' }}>
          {t(content.ui.breadcrumbHome)}
        </Link>
        <span>/</span>
        <Link to="/#products" style={{ textDecoration: 'underline' }}>
          {t(content.ui.breadcrumbTea)}
        </Link>
        <span>/</span>
        <span style={{ color: '#0B1E4A', fontWeight: 600 }}>{product.name}</span>
      </div>
      <div role="group" aria-label="চা বেছে নিন" style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {products.map((p) => {
          const selected = p.id === product.id
          return (
            <Link
              key={p.id}
              to={`/product/${p.slug}`}
              aria-current={selected ? 'page' : undefined}
              style={{
                minHeight: 44,
                padding: '0 22px',
                display: 'inline-flex',
                alignItems: 'center',
                borderRadius: 999,
                fontWeight: 700,
                fontSize: 16,
                cursor: 'pointer',
                background: selected ? '#0B1E4A' : '#fff',
                color: selected ? '#F2CF63' : '#0B1E4A',
                border: selected ? '1.5px solid #0B1E4A' : '1.5px solid #D9D2BE',
              }}
            >
              {p.name}
            </Link>
          )
        })}
      </div>
    </section>
  )
}

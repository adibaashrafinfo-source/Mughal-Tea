import { useState } from 'react'
import { Link } from 'react-router-dom'
import { content, type Product } from '@/lib/content'
import { useLocale } from '@/i18n/LocaleContext'
import { formatNumber } from '@/lib/digits'
import { formatMoney } from '@/lib/money'
import { useCart } from '@/cart/CartContext'
import { useCheckoutModal } from '@/cart/CheckoutModalContext'
import { usePricing } from '@/data/PricingContext'

interface ProductCardProps {
  product: Product
}

export default function ProductCard({ product }: ProductCardProps) {
  const { t, locale } = useLocale()
  const { addItem } = useCart()
  const { openCheckout } = useCheckoutModal()
  const { getVariant } = usePricing()
  const [size, setSize] = useState<100 | 200 | 500>(500)
  const [qty, setQty] = useState(1)
  const [added, setAdded] = useState(false)

  const price = getVariant(product.id, size).price

  const handleAddToCart = () => {
    addItem(product.id, size, qty)
    setAdded(true)
    window.setTimeout(() => setAdded(false), 1500)
    openCheckout()
  }

  const handleOrderNow = () => {
    addItem(product.id, size, qty)
    openCheckout()
  }

  return (
    <article
      className="mt-card"
      style={{
        flex: '1 1 340px',
        minWidth: 0,
        background: '#fff',
        border: '1px solid #EDE5CC',
        borderRadius: 28,
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <div style={{ position: 'relative', background: product.theme.tint, padding: '36px 20px 20px', display: 'flex', justifyContent: 'center' }}>
        <span
          style={{
            position: 'absolute',
            left: 20,
            top: 20,
            background: '#0B1E4A',
            color: '#F2CF63',
            fontWeight: 600,
            fontSize: 14,
            padding: '6px 16px',
            borderRadius: 999,
          }}
        >
          {t(product.badge)}
        </span>
        <Link to={`/product/${product.slug}`}>
          <img src={product.image} alt={product.name} style={{ width: 270, maxWidth: '100%', height: 'auto', display: 'block', mixBlendMode: 'multiply' }} />
        </Link>
      </div>
      <div style={{ padding: '26px 28px 30px', display: 'flex', flexDirection: 'column', gap: 14, flex: 1 }}>
        <h3 style={{ fontFamily: "'Noto Serif Bengali',serif", fontWeight: 700, fontSize: 24, lineHeight: 1.35, margin: 0, color: '#0B1E4A' }}>
          {product.name}
        </h3>
        <div style={{ fontFamily: "'Noto Serif Bengali',serif", fontWeight: 600, fontSize: 17, lineHeight: 1.55, color: '#5B6784' }}>
          {t(product.headline)}
        </div>
        <div role="group" aria-label={t(content.ui.packSize)} style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {content.commerce.packSizes.map((z) => {
            const selected = z === size
            return (
              <button
                key={z}
                type="button"
                aria-pressed={selected}
                onClick={() => setSize(z as 100 | 200 | 500)}
                style={{
                  minHeight: 44,
                  padding: '0 18px',
                  borderRadius: 999,
                  fontWeight: 600,
                  fontSize: 15,
                  cursor: 'pointer',
                  background: selected ? '#0B1E4A' : '#fff',
                  color: selected ? '#F2CF63' : '#0B1E4A',
                  border: selected ? '1.5px solid #0B1E4A' : '1.5px solid #D9D2BE',
                }}
              >
                {t(content.ui.grams, { n: formatNumber(z, locale) })}
              </button>
            )
          })}
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
          <div>
            <span style={{ fontFamily: "'Noto Serif Bengali',serif", fontWeight: 800, fontSize: 34, color: '#0B1E4A' }}>
              {formatMoney(price, locale)}
            </span>{' '}
            <span style={{ fontSize: 15, color: '#5B6784' }}>{t(content.ui.perUnit, { size: formatNumber(size, locale) })}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', border: '1.5px solid #D9D2BE', borderRadius: 999 }}>
            <button
              type="button"
              aria-label="পরিমাণ কমান"
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              style={{ width: 44, height: 44, border: 0, background: 'transparent', fontSize: 22, cursor: 'pointer', color: '#0B1E4A' }}
            >
              −
            </button>
            <span style={{ minWidth: 28, textAlign: 'center', fontWeight: 700, fontSize: 17 }}>{formatNumber(qty, locale)}</span>
            <button
              type="button"
              aria-label="পরিমাণ বাড়ান"
              onClick={() => setQty((q) => q + 1)}
              style={{ width: 44, height: 44, border: 0, background: 'transparent', fontSize: 22, cursor: 'pointer', color: '#0B1E4A' }}
            >
              +
            </button>
          </div>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 'auto', paddingTop: 6 }}>
          <button
            type="button"
            onClick={handleAddToCart}
            style={{ flex: '1 1 140px', minHeight: 50, borderRadius: 14, border: '1.5px solid #0B1E4A', background: '#fff', color: '#0B1E4A', fontWeight: 600, fontSize: 16, cursor: 'pointer' }}
          >
            {added ? t(content.ui.added) : t(content.ui.addToCart)}
          </button>
          <button
            type="button"
            onClick={handleOrderNow}
            style={{
              flex: '1 1 140px',
              minHeight: 50,
              borderRadius: 14,
              border: 0,
              background: '#0B1E4A',
              color: '#F2CF63',
              fontWeight: 700,
              fontSize: 16,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              textAlign: 'center',
            }}
          >
            {t(content.ui.orderNow)}
          </button>
        </div>
      </div>
    </article>
  )
}

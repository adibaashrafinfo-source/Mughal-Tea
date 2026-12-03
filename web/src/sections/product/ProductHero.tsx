import { useState } from 'react'
import { content, type Product } from '@/lib/content'
import { useLocale } from '@/i18n/LocaleContext'
import { formatNumber } from '@/lib/digits'
import { formatMoney } from '@/lib/money'
import { WhatsAppGlyph } from '@/components/WhatsAppIcon'
import { useCart } from '@/cart/CartContext'
import { useCheckoutModal } from '@/cart/CheckoutModalContext'
import { usePricing } from '@/data/PricingContext'

interface ProductHeroProps {
  product: Product
}

const THUMB_WIDTH: Record<100 | 200 | 500, number> = { 100: 50, 200: 66, 500: 86 }

const BADGES: { bn: string; en: string }[] = [
  { bn: 'ক্যাশ অন ডেলিভারি', en: 'Cash on delivery' },
  { bn: '১,৫০০+ অর্ডারে ফ্রি ডেলিভারি', en: 'Free delivery on orders ৳1,500+' },
  { bn: '১০০% ফ্রেশ', en: '100% fresh' },
]

export default function ProductHero({ product }: ProductHeroProps) {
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
    <section style={{ maxWidth: 1200, margin: '0 auto', padding: '28px 24px 72px', display: 'flex', flexWrap: 'wrap', gap: 40, alignItems: 'flex-start' }}>
      <div style={{ flex: '1 1 460px', minWidth: 0 }}>
        <div
          style={{
            position: 'relative',
            background: product.theme.tint,
            borderRadius: 32,
            padding: '48px 24px 28px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 24,
            border: '1px solid #EDE5CC',
          }}
        >
          <span style={{ position: 'absolute', left: 24, top: 24, background: '#0B1E4A', color: '#F2CF63', fontWeight: 600, fontSize: 14, padding: '6px 16px', borderRadius: 999 }}>
            {t(product.badge)}
          </span>
          <div className="mt-float" style={{ width: 340, maxWidth: '100%', mixBlendMode: 'multiply' }}>
            <img src={product.image} alt={product.name} style={{ width: '100%', height: 'auto', display: 'block' }} />
          </div>
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: 14 }} role="group" aria-label="প্যাক সাইজ ছবি দেখে বাছুন">
            {content.commerce.packSizes.map((z) => {
              const selected = z === size
              return (
                <button
                  key={z}
                  type="button"
                  aria-label={t(content.ui.grams, { n: formatNumber(z, locale) })}
                  aria-pressed={selected}
                  onClick={() => setSize(z as 100 | 200 | 500)}
                  style={{
                    cursor: 'pointer',
                    borderRadius: 16,
                    padding: '10px 14px 8px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 4,
                    minWidth: 84,
                    border: selected ? '2px solid #D9A520' : '1.5px solid #E2DABF',
                    background: selected ? '#FBF1D4' : '#fff',
                  }}
                >
                  <img src={product.image} alt="" style={{ width: THUMB_WIDTH[z as 100 | 200 | 500], height: 'auto', display: 'block', mixBlendMode: 'multiply' }} />
                  <span style={{ fontSize: 13, fontWeight: 600, color: '#0B1E4A' }}>{t(content.ui.grams, { n: formatNumber(z, locale) })}</span>
                </button>
              )
            })}
          </div>
        </div>
      </div>

      <div style={{ flex: '1 1 480px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 18 }}>
        <div style={{ fontWeight: 700, fontSize: 14, letterSpacing: '.1em', color: '#8A6200' }}>{product.catLabel}</div>
        <h1 style={{ fontFamily: "'Noto Serif Bengali',serif", fontWeight: 800, fontSize: 50, lineHeight: 1.2, margin: 0, color: '#0B1E4A' }}>{product.name}</h1>
        <div style={{ fontFamily: "'Playfair Display',serif", fontStyle: 'italic', fontSize: 20, color: '#8A6200', marginTop: -6 }}>{t(product.subtitle)}</div>
        <div style={{ fontFamily: "'Noto Serif Bengali',serif", fontWeight: 700, fontSize: 24, lineHeight: 1.5, color: '#0B1E4A', borderLeft: '4px solid #D9A520', paddingLeft: 16 }}>
          {t(product.headline)}
        </div>
        {product.intro.map((para, i) => (
          <p key={i} style={{ margin: 0, fontSize: 18, lineHeight: 1.8, color: '#3A4663' }}>
            {t(para)}
          </p>
        ))}

        <div style={{ borderTop: '1px solid #E4DCC3', paddingTop: 20 }}>
          <div style={{ fontWeight: 700, fontSize: 16, color: '#0B1E4A', marginBottom: 10 }}>{t(content.ui.packSize)}</div>
          <div role="group" aria-label={t(content.ui.packSize)} style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            {content.commerce.packSizes.map((z) => {
              const selected = z === size
              return (
                <button
                  key={z}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setSize(z as 100 | 200 | 500)}
                  style={{
                    minHeight: 48,
                    padding: '0 24px',
                    borderRadius: 999,
                    fontWeight: 600,
                    fontSize: 16,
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
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '16px 28px' }}>
          <div>
            <span style={{ fontFamily: "'Noto Serif Bengali',serif", fontWeight: 800, fontSize: 44, color: '#0B1E4A' }}>{formatMoney(price, locale)}</span>{' '}
            <span style={{ fontSize: 16, color: '#5B6784' }}>{t(content.ui.perUnit, { size: formatNumber(size, locale) })}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', border: '1.5px solid #D9D2BE', borderRadius: 999, background: '#fff' }}>
            <button
              type="button"
              aria-label="পরিমাণ কমান"
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              style={{ width: 48, height: 48, border: 0, background: 'transparent', fontSize: 24, cursor: 'pointer', color: '#0B1E4A' }}
            >
              −
            </button>
            <span style={{ minWidth: 30, textAlign: 'center', fontWeight: 700, fontSize: 18 }}>{formatNumber(qty, locale)}</span>
            <button
              type="button"
              aria-label="পরিমাণ বাড়ান"
              onClick={() => setQty((q) => q + 1)}
              style={{ width: 48, height: 48, border: 0, background: 'transparent', fontSize: 24, cursor: 'pointer', color: '#0B1E4A' }}
            >
              +
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
          <button
            type="button"
            onClick={handleAddToCart}
            style={{ flex: '1 1 180px', minHeight: 58, borderRadius: 16, border: '1.5px solid #0B1E4A', background: '#fff', color: '#0B1E4A', fontWeight: 700, fontSize: 18, cursor: 'pointer' }}
          >
            {added ? t(content.ui.added) : t(content.ui.addToCart)}
          </button>
          <button
            type="button"
            onClick={handleOrderNow}
            style={{
              flex: '1 1 180px',
              minHeight: 58,
              borderRadius: 16,
              border: 0,
              background: '#0B1E4A',
              color: '#F2CF63',
              fontWeight: 700,
              fontSize: 18,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 12px 28px rgba(11,30,74,.25)',
            }}
          >
            {t(content.ui.orderNow)}
          </button>
        </div>

        <a
          href={content.contact.whatsapp as string}
          style={{ display: 'inline-flex', alignItems: 'center', gap: 10, fontWeight: 600, fontSize: 16, color: '#0E6B4A', minHeight: 44 }}
        >
          <WhatsAppGlyph />
          {t(content.ui.whatsappOrder)} {t((content.contact as { hotlineDisplay: { bn: string; en: string } }).hotlineDisplay)}
        </a>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
          {BADGES.map((badge, i) => (
            <span key={i} style={{ background: '#fff', border: '1px solid #EDE5CC', borderRadius: 999, padding: '8px 16px', fontSize: 14, fontWeight: 600 }}>
              {t(badge)}
            </span>
          ))}
        </div>
      </div>
    </section>
  )
}

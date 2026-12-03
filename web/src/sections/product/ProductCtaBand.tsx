import { content, type Product } from '@/lib/content'
import { useLocale } from '@/i18n/LocaleContext'
import { useCheckoutModal } from '@/cart/CheckoutModalContext'

interface ProductCtaBandProps {
  product: Product
}

export default function ProductCtaBand({ product }: ProductCtaBandProps) {
  const { t } = useLocale()
  const { openCheckout } = useCheckoutModal()
  const ctaBand = content.productPage.ctaBand as { title: { bn: string; en: string }; order: { bn: string; en: string }; whatsapp: { bn: string; en: string } }

  return (
    <section style={{ padding: '80px 24px', background: '#F4EEDC' }}>
      <div
        style={{
          maxWidth: 1200,
          margin: '0 auto',
          background: 'linear-gradient(120deg,#0B1E4A,#12306E)',
          border: '2px solid #D9A520',
          borderRadius: 32,
          padding: '56px 48px',
          textAlign: 'center',
        }}
      >
        <div style={{ fontFamily: "'Noto Serif Bengali',serif", fontWeight: 800, fontSize: 36, lineHeight: 1.4, color: '#fff' }}>
          {product.name} – <span style={{ color: '#F2CF63' }}>{t(product.headline)}</span>
        </div>
        <div style={{ fontFamily: "'Playfair Display',serif", fontStyle: 'italic', fontWeight: 600, fontSize: 20, color: '#C9D2EA', marginTop: 14 }}>
          {content.brand.taglineSecondary as string}
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, justifyContent: 'center', marginTop: 32 }}>
          <button
            type="button"
            onClick={openCheckout}
            style={{ display: 'inline-flex', alignItems: 'center', background: '#D9A520', color: '#0B1E4A', fontWeight: 700, fontSize: 18, padding: '0 36px', minHeight: 56, borderRadius: 999, border: 0, cursor: 'pointer' }}
          >
            {t(ctaBand.order)}
          </button>
          <a
            href={content.contact.whatsapp as string}
            style={{ display: 'inline-flex', alignItems: 'center', color: '#fff', fontWeight: 600, fontSize: 18, padding: '0 30px', minHeight: 56, borderRadius: 999, border: '1.5px solid rgba(255,255,255,.55)' }}
          >
            {t(ctaBand.whatsapp)}
          </a>
        </div>
      </div>
    </section>
  )
}

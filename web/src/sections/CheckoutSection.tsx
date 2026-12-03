import { content, type Localized } from '@/lib/content'
import { useLocale } from '@/i18n/LocaleContext'
import CheckoutFormCard from '@/sections/CheckoutFormCard'

type CheckoutHeading = { eyebrow: Localized; title: Localized; sub: Localized }

export default function CheckoutSection() {
  const { t } = useLocale()
  const copy = content.checkout as unknown as CheckoutHeading

  return (
    <section id="checkout" style={{ padding: '96px 24px', background: '#F4EEDC' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ color: '#8A6200', fontWeight: 700, fontSize: 16, letterSpacing: '.1em' }}>{t(copy.eyebrow)}</div>
          <h2 style={{ fontFamily: "'Noto Serif Bengali',serif", fontWeight: 800, fontSize: 42, lineHeight: 1.3, margin: '12px 0 0', color: '#0B1E4A' }}>
            {t(copy.title)}
          </h2>
          <p style={{ fontSize: 18, color: '#5B6784', margin: '12px 0 0' }}>{t(copy.sub)}</p>
        </div>

        <div style={{ marginTop: 48 }}>
          <CheckoutFormCard />
        </div>
      </div>
    </section>
  )
}

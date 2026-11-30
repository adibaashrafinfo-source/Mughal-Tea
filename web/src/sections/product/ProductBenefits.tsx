import { content, type Product } from '@/lib/content'
import { useLocale } from '@/i18n/LocaleContext'
import Icon from '@/components/Icon'

interface ProductBenefitsProps {
  product: Product
}

const BENEFIT_ICONS: Array<keyof typeof content.icons> = ['bolt', 'shield', 'leaf', 'cup']

export default function ProductBenefits({ product }: ProductBenefitsProps) {
  const { t } = useLocale()

  return (
    <section id="benefits" style={{ padding: '88px 24px', background: '#0A4D3A', color: '#fff', position: 'relative', overflow: 'hidden' }}>
      <div aria-hidden="true" style={{ position: 'absolute', left: -160, bottom: -200, width: 520, height: 520, borderRadius: '50%', border: '1px solid rgba(242,207,99,.25)' }} />
      <div style={{ position: 'relative', maxWidth: 1200, margin: '0 auto' }}>
        <div style={{ maxWidth: 620 }}>
          <div style={{ color: '#F2CF63', fontWeight: 700, fontSize: 15, letterSpacing: '.1em' }}>{t(content.productPage.benefitsEyebrow as { bn: string; en: string })}</div>
          <h2 style={{ fontFamily: "'Noto Serif Bengali',serif", fontWeight: 800, fontSize: 40, lineHeight: 1.3, margin: '10px 0 0' }}>
            {t(content.productPage.benefitsTitle as { bn: string; en: string })}
          </h2>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 20, marginTop: 44 }}>
          {product.benefits.map((benefit, i) => (
            <div key={i} style={{ flex: '1 1 250px', minWidth: 0, background: 'rgba(255,255,255,.07)', border: '1px solid rgba(242,207,99,.3)', borderRadius: 24, padding: 28 }}>
              <span style={{ width: 54, height: 54, borderRadius: '50%', background: '#F2CF63', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Icon name={BENEFIT_ICONS[i]} size={26} stroke="#0A4D3A" strokeWidth={1.8} />
              </span>
              <h3 style={{ fontFamily: "'Noto Serif Bengali',serif", fontWeight: 700, fontSize: 22, margin: '18px 0 0' }}>{t(benefit.title)}</h3>
              <p style={{ fontSize: 16, lineHeight: 1.75, color: '#CFE6DC', margin: '8px 0 0' }}>{t(benefit.text)}</p>
            </div>
          ))}
        </div>
        <p style={{ fontSize: 14, color: '#BFD9CE', margin: '28px 0 0' }}>{t(content.productPage.disclaimer as { bn: string; en: string })}</p>
      </div>
    </section>
  )
}

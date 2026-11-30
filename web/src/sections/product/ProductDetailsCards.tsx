import { content, type Product } from '@/lib/content'
import { useLocale } from '@/i18n/LocaleContext'
import { CheckIcon } from '@/components/WhatsAppIcon'

interface ProductDetailsCardsProps {
  product: Product
}

const SPEC_ROWS: Array<keyof Product['specs'] | 'packSize'> = ['teaCategory', 'mainAppeal', 'suitability', 'usage', 'packaging', 'packSize']

export default function ProductDetailsCards({ product }: ProductDetailsCardsProps) {
  const { t } = useLocale()
  const specLabels = content.productPage.specLabels as Record<string, { bn: string; en: string }>

  return (
    <section id="details" style={{ background: '#fff', borderTop: '1px solid #EDE5CC', padding: '88px 24px' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto', display: 'flex', flexWrap: 'wrap', gap: 32, alignItems: 'stretch' }}>
        <div style={{ flex: '1 1 520px', minWidth: 0, background: '#FBF7EC', border: '1px solid #EDE5CC', borderRadius: 28, padding: 36 }}>
          <div style={{ color: '#8A6200', fontWeight: 700, fontSize: 15, letterSpacing: '.1em' }}>{t(content.productPage.featuresEyebrow as { bn: string; en: string })}</div>
          <h2 style={{ fontFamily: "'Noto Serif Bengali',serif", fontWeight: 800, fontSize: 32, lineHeight: 1.35, margin: '10px 0 0', color: '#0B1E4A' }}>
            {t(content.productPage.featuresTitle as { bn: string; en: string }, { name: product.name })}
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginTop: 26 }}>
            {product.features.map((feature, i) => (
              <div key={i} style={{ display: 'flex', gap: 14, alignItems: 'flex-start', fontSize: 18, lineHeight: 1.6 }}>
                <span style={{ flex: 'none', width: 32, height: 32, borderRadius: '50%', background: '#0B1E4A', display: 'flex', alignItems: 'center', justifyContent: 'center', marginTop: 1 }}>
                  <CheckIcon />
                </span>
                <span>{t(feature)}</span>
              </div>
            ))}
          </div>
        </div>

        <div style={{ flex: '1 1 420px', minWidth: 0, background: '#0B1E4A', color: '#fff', borderRadius: 28, padding: 36 }}>
          <div style={{ color: '#F2CF63', fontWeight: 700, fontSize: 15, letterSpacing: '.1em' }}>{t(content.productPage.specEyebrow as { bn: string; en: string })}</div>
          <h2 style={{ fontFamily: "'Noto Serif Bengali',serif", fontWeight: 800, fontSize: 32, lineHeight: 1.35, margin: '10px 0 0' }}>
            {t(content.productPage.specTitle as { bn: string; en: string })}
          </h2>
          <div style={{ marginTop: 22 }}>
            {SPEC_ROWS.map((key) => (
              <div
                key={key}
                style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 16px', justifyContent: 'space-between', padding: '14px 0', borderBottom: '1px solid rgba(255,255,255,.16)', fontSize: 17 }}
              >
                <span style={{ color: '#C9D2EA' }}>{t(specLabels[key])}</span>
                <span style={{ fontWeight: 600, color: '#F2CF63', textAlign: 'right' }}>
                  {key === 'packSize' ? t(content.productPage.packSizeValue as { bn: string; en: string }) : t(product.specs[key as keyof Product['specs']])}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

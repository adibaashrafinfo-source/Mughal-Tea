import { content, type Localized } from '@/lib/content'
import { useLocale } from '@/i18n/LocaleContext'
import Icon from '@/components/Icon'

interface FacilityItem {
  icon: string
  title: Localized
  shortText?: Localized
  text: Localized
}

const PRODUCT_PAGE_ICON_ORDER = ['cash', 'truck', 'gift', 'shield']

export default function ProductFacilityStrip() {
  const { t } = useLocale()
  const section = content.facilitySection as { productPageEyebrow: Localized; productPageTitle: Localized; items: FacilityItem[] }
  const byIcon = new Map(section.items.map((item) => [item.icon, item]))
  const items = PRODUCT_PAGE_ICON_ORDER.map((icon) => byIcon.get(icon)).filter((item): item is FacilityItem => Boolean(item))

  return (
    <section style={{ padding: '80px 24px', background: '#FBF7EC' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ color: '#8A6200', fontWeight: 700, fontSize: 15, letterSpacing: '.1em' }}>{t(section.productPageEyebrow)}</div>
          <h2 style={{ fontFamily: "'Noto Serif Bengali',serif", fontWeight: 800, fontSize: 36, lineHeight: 1.3, margin: '10px 0 0', color: '#0B1E4A' }}>
            {t(section.productPageTitle)}
          </h2>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 20, marginTop: 40 }}>
          {items.map((item, i) => (
            <div
              key={i}
              className="mt-card"
              style={{ flex: '1 1 250px', minWidth: 0, background: '#fff', border: '1px solid #EDE5CC', borderRadius: 22, padding: 26, display: 'flex', flexDirection: 'column', gap: 14 }}
            >
              <span style={{ width: 54, height: 54, borderRadius: 16, background: '#0B1E4A', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Icon name={item.icon as keyof typeof content.icons} size={26} stroke="#F2CF63" strokeWidth={1.7} />
              </span>
              <span>
                <span style={{ display: 'block', fontWeight: 700, fontSize: 19, color: '#0B1E4A' }}>{t(item.title)}</span>
                <span style={{ display: 'block', fontSize: 15, lineHeight: 1.65, color: '#5B6784', marginTop: 4 }}>{t(item.shortText ?? item.text)}</span>
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

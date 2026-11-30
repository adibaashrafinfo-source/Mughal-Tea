import { content, type Localized } from '@/lib/content'
import { useLocale } from '@/i18n/LocaleContext'
import Icon from '@/components/Icon'

interface FacilityItem {
  icon: string
  title: Localized
  text: Localized
}

export default function FacilitySection() {
  const { t } = useLocale()
  const section = content.facilitySection as { eyebrow: Localized; title: Localized; items: FacilityItem[] }

  return (
    <section id="facility" style={{ padding: '88px 24px', background: '#fff', borderTop: '1px solid #EDE5CC' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ color: '#8A6200', fontWeight: 700, fontSize: 16, letterSpacing: '.1em' }}>{t(section.eyebrow)}</div>
          <h2 style={{ fontFamily: "'Noto Serif Bengali',serif", fontWeight: 800, fontSize: 42, lineHeight: 1.3, margin: '12px 0 0', color: '#0B1E4A' }}>
            {t(section.title)}
          </h2>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 22, marginTop: 52 }}>
          {section.items.map((item, i) => (
            <div
              key={i}
              className="mt-card"
              style={{ flex: '1 1 340px', minWidth: 0, background: '#FBF7EC', border: '1px solid #EDE5CC', borderRadius: 22, padding: 28, display: 'flex', gap: 18 }}
            >
              <span style={{ flex: 'none', width: 58, height: 58, borderRadius: 16, background: '#0B1E4A', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Icon name={item.icon as keyof typeof content.icons} size={28} stroke="#F2CF63" strokeWidth={1.7} />
              </span>
              <span>
                <span style={{ display: 'block', fontWeight: 700, fontSize: 20, color: '#0B1E4A' }}>{t(item.title)}</span>
                <span style={{ display: 'block', fontSize: 16, lineHeight: 1.65, color: '#5B6784', marginTop: 6 }}>{t(item.text)}</span>
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

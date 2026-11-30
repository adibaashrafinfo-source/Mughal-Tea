import { content, type Localized } from '@/lib/content'
import { useLocale } from '@/i18n/LocaleContext'
import { bnDigits } from '@/lib/digits'
import Icon from '@/components/Icon'

interface WhyItem {
  n: string
  icon: string
  title: Localized
  text: Localized
}

export default function WhySection() {
  const { t, locale } = useLocale()
  const section = content.whySection as { eyebrow: Localized; title: Localized; sub: Localized; items: WhyItem[] }

  return (
    <section id="why" style={{ position: 'relative', background: '#0A4D3A', color: '#fff', overflow: 'hidden', padding: '96px 24px' }}>
      <div
        aria-hidden="true"
        style={{ position: 'absolute', right: -180, top: -180, width: 560, height: 560, borderRadius: '50%', border: '1px solid rgba(242,207,99,.25)' }}
      />
      <div style={{ position: 'relative', maxWidth: 1200, margin: '0 auto' }}>
        <div style={{ maxWidth: 640 }}>
          <div style={{ color: '#F2CF63', fontWeight: 700, fontSize: 16, letterSpacing: '.1em' }}>{t(section.eyebrow)}</div>
          <h2 style={{ fontFamily: "'Noto Serif Bengali',serif", fontWeight: 800, fontSize: 44, lineHeight: 1.3, margin: '12px 0 0' }}>{t(section.title)}</h2>
          <p style={{ fontSize: 18, lineHeight: 1.75, color: '#CFE6DC', margin: '16px 0 0' }}>{t(section.sub)}</p>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 24, marginTop: 52 }}>
          {section.items.map((item, i) => (
            <div key={i} style={{ flex: '1 1 320px', minWidth: 0, background: 'rgba(255,255,255,.07)', border: '1px solid rgba(242,207,99,.3)', borderRadius: 24, padding: 32 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ width: 60, height: 60, borderRadius: '50%', background: '#F2CF63', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Icon name={item.icon as keyof typeof content.icons} size={30} stroke="#0A4D3A" strokeWidth={1.8} />
                </span>
                <span aria-hidden="true" style={{ fontFamily: "'Playfair Display',serif", fontWeight: 700, fontSize: 48, color: 'rgba(242,207,99,.4)' }}>
                  {locale === 'bn' ? bnDigits(item.n) : item.n}
                </span>
              </div>
              <h3 style={{ fontFamily: "'Noto Serif Bengali',serif", fontWeight: 700, fontSize: 26, margin: '22px 0 0' }}>{t(item.title)}</h3>
              <p style={{ fontSize: 17, lineHeight: 1.75, color: '#CFE6DC', margin: '10px 0 0' }}>{t(item.text)}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

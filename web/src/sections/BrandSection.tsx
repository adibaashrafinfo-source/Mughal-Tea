import { content, type Localized } from '@/lib/content'
import { useLocale } from '@/i18n/LocaleContext'
import { CheckIcon } from '@/components/WhatsAppIcon'

export default function BrandSection() {
  const { t } = useLocale()
  const section = content.brandSection as { eyebrow: Localized; title: Localized; paras: Localized[]; quote: string; points: Localized[] }

  return (
    <section id="brand" style={{ padding: '96px 24px', background: '#F4EEDC' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto', display: 'flex', flexWrap: 'wrap', gap: 48, alignItems: 'center' }}>
        <div style={{ flex: '1 1 460px', minWidth: 0 }}>
          <div style={{ color: '#8A6200', fontWeight: 700, fontSize: 16, letterSpacing: '.1em' }}>{t(section.eyebrow)}</div>
          <h2 style={{ fontFamily: "'Noto Serif Bengali',serif", fontWeight: 800, fontSize: 44, lineHeight: 1.3, margin: '12px 0 0', color: '#0B1E4A' }}>
            {t(section.title)}
          </h2>
          {section.paras.map((para, i) => (
            <p key={i} style={{ fontSize: 19, lineHeight: 1.8, color: '#3A4663', margin: i === 0 ? '20px 0 0' : '12px 0 0' }}>
              {t(para)}
            </p>
          ))}
          <div
            style={{
              fontFamily: "'Playfair Display',serif",
              fontStyle: 'italic',
              fontWeight: 600,
              fontSize: 24,
              lineHeight: 1.5,
              color: '#8A6200',
              marginTop: 28,
              paddingTop: 24,
              borderTop: '2px solid #D9A520',
              maxWidth: 480,
            }}
          >
            {section.quote}
          </div>
        </div>
        <div
          style={{
            flex: '1 1 420px',
            minWidth: 0,
            background: '#0B1E4A',
            borderRadius: 28,
            padding: 36,
            display: 'flex',
            flexDirection: 'column',
            gap: 18,
            border: '2px solid #D9A520',
          }}
        >
          {section.points.map((point, i) => (
            <div key={i} style={{ display: 'flex', gap: 14, alignItems: 'center', color: '#fff', fontSize: 18, fontWeight: 500, lineHeight: 1.5 }}>
              <span style={{ flex: 'none', width: 34, height: 34, borderRadius: '50%', background: '#D9A520', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <CheckIcon size={18} stroke="#0B1E4A" />
              </span>
              <span>{t(point)}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

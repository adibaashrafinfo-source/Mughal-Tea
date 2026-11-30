import { content, type Localized } from '@/lib/content'
import { useLocale } from '@/i18n/LocaleContext'

export default function DealerCta() {
  const { t } = useLocale()
  const cta = content.dealerCta as { title: Localized; sub: Localized; button: Localized }

  return (
    <section style={{ padding: '72px 24px', background: '#fff' }}>
      <div
        style={{
          maxWidth: 1200,
          margin: '0 auto',
          background: 'linear-gradient(120deg,#0B1E4A,#12306E)',
          borderRadius: 32,
          padding: 48,
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 24,
          border: '2px solid #D9A520',
        }}
      >
        <div style={{ flex: '1 1 420px', minWidth: 0 }}>
          <h2 style={{ fontFamily: "'Noto Serif Bengali',serif", fontWeight: 800, fontSize: 34, lineHeight: 1.35, margin: 0, color: '#fff' }}>
            {t(cta.title)}
          </h2>
          <p style={{ fontSize: 17, lineHeight: 1.7, color: '#D8DEEE', margin: '10px 0 0' }}>{t(cta.sub)}</p>
        </div>
        <a
          href={content.contact.whatsapp as string}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            background: '#D9A520',
            color: '#0B1E4A',
            fontWeight: 700,
            fontSize: 18,
            padding: '0 34px',
            minHeight: 56,
            borderRadius: 999,
          }}
        >
          {t(cta.button)}
        </a>
      </div>
    </section>
  )
}

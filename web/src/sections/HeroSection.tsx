import { content, type Localized } from '@/lib/content'
import { useLocale } from '@/i18n/LocaleContext'
import { ArrowRightIcon } from '@/components/WhatsAppIcon'

interface Hero {
  eyebrow: Localized
  titleLine1: Localized
  titleLine2: Localized
  sub: Localized
  ctaPrimary: Localized
  ctaSecondary: Localized
  ticks: Localized[]
  packs: string[]
}

export default function HeroSection() {
  const { t } = useLocale()
  const hero = content.hero as unknown as Hero
  const packImage = (id: string) => content.products.find((p) => p.id === id)?.image

  return (
    <section
      id="top"
      style={{
        position: 'relative',
        background: 'linear-gradient(135deg,#0B1E4A 0%,#07142F 70%)',
        color: '#fff',
        overflow: 'hidden',
      }}
    >
      <div
        aria-hidden="true"
        style={{ position: 'absolute', right: -140, top: -120, width: 760, height: 760, borderRadius: '50%', border: '2px solid rgba(217,165,32,.28)' }}
      />
      <div
        aria-hidden="true"
        style={{ position: 'absolute', right: -60, top: -40, width: 600, height: 600, borderRadius: '50%', border: '1px solid rgba(217,165,32,.2)' }}
      />
      <div
        aria-hidden="true"
        style={{ position: 'absolute', left: -200, bottom: -260, width: 560, height: 560, borderRadius: '50%', background: 'rgba(14,122,85,.18)' }}
      />
      <div
        style={{
          position: 'relative',
          maxWidth: 1200,
          margin: '0 auto',
          padding: '72px 24px 88px',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: 48,
        }}
      >
        <div style={{ flex: '1 1 460px', minWidth: 0 }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 10,
              color: '#F2CF63',
              fontWeight: 600,
              fontSize: 15,
              letterSpacing: '.08em',
              border: '1px solid rgba(242,207,99,.45)',
              padding: '8px 18px',
              borderRadius: 999,
            }}
          >
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#F2CF63' }} />
            <span>{t(hero.eyebrow)}</span>
          </div>
          <h1 style={{ fontFamily: "'Noto Serif Bengali',serif", fontWeight: 800, fontSize: 60, lineHeight: 1.28, margin: '26px 0 0', color: '#fff' }}>
            {t(hero.titleLine1)}
            <br />
            <span style={{ color: '#F2CF63' }}>{t(hero.titleLine2)}</span>
          </h1>
          <p style={{ fontSize: 20, lineHeight: 1.75, color: '#D8DEEE', maxWidth: 540, margin: '24px 0 0' }}>{t(hero.sub)}</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, marginTop: 36 }}>
            <a
              href="#products"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 10,
                background: '#D9A520',
                color: '#0B1E4A',
                fontWeight: 700,
                fontSize: 18,
                padding: '0 32px',
                minHeight: 56,
                borderRadius: 999,
                boxShadow: '0 12px 30px rgba(217,165,32,.35)',
              }}
            >
              {t(hero.ctaPrimary)}
              <ArrowRightIcon />
            </a>
            <a
              href={content.contact.whatsapp as string}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                fontWeight: 600,
                fontSize: 18,
                color: '#fff',
                border: '1.5px solid rgba(255,255,255,.55)',
                padding: '0 28px',
                minHeight: 56,
                borderRadius: 999,
              }}
            >
              {t(hero.ctaSecondary)}
            </a>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px 28px', marginTop: 40, color: '#C9D2EA', fontSize: 15, fontWeight: 500 }}>
            {hero.ticks.map((tick, i) => (
              <span key={i}>{t(tick)}</span>
            ))}
          </div>
        </div>
        <div
          style={{
            flex: '1 1 440px',
            minWidth: 0,
            position: 'relative',
            height: 540,
            maxWidth: 580,
            background: 'radial-gradient(circle at 50% 38%,#FFFDF5 0%,#F6EBCB 100%)',
            borderRadius: 44,
            border: '2px solid rgba(217,165,32,.65)',
            overflow: 'hidden',
          }}
        >
          <div
            className="mt-float"
            style={{ position: 'absolute', left: -14, top: 190, width: 230, height: 307, zIndex: 2, ['--r' as string]: '-6deg', transform: 'rotate(-6deg)', mixBlendMode: 'multiply' }}
          >
            <img src={packImage('diamond')} alt="Mughal Diamond" style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }} />
          </div>
          <div
            className="mt-float"
            style={{ position: 'absolute', left: '50%', marginLeft: -150, top: 70, width: 300, height: 400, zIndex: 3, mixBlendMode: 'multiply' }}
          >
            <img src={packImage('gold')} alt="Mughal Gold" style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }} />
          </div>
          <div
            className="mt-float"
            style={{ position: 'absolute', right: -14, top: 190, width: 230, height: 307, zIndex: 2, ['--r' as string]: '6deg', transform: 'rotate(6deg)', mixBlendMode: 'multiply' }}
          >
            <img src={packImage('silver')} alt="Mughal Silver" style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }} />
          </div>
        </div>
      </div>
    </section>
  )
}

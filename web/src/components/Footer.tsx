import { Link } from 'react-router-dom'
import { content } from '@/lib/content'
import { useLocale } from '@/i18n/LocaleContext'

interface FooterProps {
  compact?: boolean
}

export default function Footer({ compact = false }: FooterProps) {
  const { t } = useLocale()
  const brand = content.brand as { logo: string; footerBlurb: { bn: string; en: string }; copyright: { bn: string; en: string }; designCredit: string }
  const contact = content.contact as {
    hotlineDisplay: { bn: string; en: string }
    tel: string
    address: { bn: string; en: string }
  }

  return (
    <footer style={{ background: '#07142F', color: '#C9D2EA', padding: compact ? '56px 24px 26px' : '72px 24px 28px' }}>
      <div
        className={compact ? undefined : 'mt-footer-grid'}
        style={{ maxWidth: 1200, margin: '0 auto', display: 'flex', flexWrap: 'wrap', gap: compact ? 32 : 40, justifyContent: compact ? 'space-between' : undefined, alignItems: compact ? 'flex-start' : undefined }}
      >
        <div className={compact ? undefined : 'mt-footer-brand-col'} style={{ flex: '1 1 300px', minWidth: 0 }}>
          <Link to="/">
            <img
              src={brand.logo}
              alt="Mughal Tea"
              style={{ height: compact ? 100 : 110, width: 'auto', display: 'block', borderRadius: 16 }}
            />
          </Link>
          {!compact && (
            <p style={{ fontSize: 16, lineHeight: 1.75, margin: '18px 0 0', maxWidth: 340 }}>{t(brand.footerBlurb)}</p>
          )}
        </div>

        {!compact && (
          <div className="mt-footer-link-col" style={{ flex: '1 1 180px', minWidth: 0 }}>
            <p style={{ color: '#F2CF63', fontSize: 17, fontWeight: 700, margin: '0 0 16px' }}>{t(content.footer.quickLinks as { bn: string; en: string })}</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 16 }}>
              {(content.nav.landing as { href: string; label: { bn: string; en: string } }[]).map((item) => (
                <a key={item.href} href={`/${item.href}`}>
                  {t(item.label)}
                </a>
              ))}
            </div>
          </div>
        )}

        <div className={compact ? undefined : 'mt-footer-link-col'} style={{ flex: compact ? '0 1 auto' : '1 1 180px', minWidth: 0 }}>
          {!compact && (
            <p style={{ color: '#F2CF63', fontSize: 17, fontWeight: 700, margin: '0 0 16px' }}>{t(content.footer.policies as { bn: string; en: string })}</p>
          )}
          <div style={{ display: 'flex', flexDirection: compact ? 'row' : 'column', gap: compact ? 8 : 10, fontSize: 16 }}>
            {compact && <Link to="/">{t({ bn: 'হোম', en: 'Home' })}</Link>}
            {(content.footer.policyLinks as { href: string; label: { bn: string; en: string } }[]).map((item) =>
              compact ? (
                <span key={item.href}>{t(item.label)}</span>
              ) : (
                <span key={item.href}>{t(item.label)}</span>
              ),
            )}
          </div>
        </div>

        <div className={compact ? undefined : 'mt-footer-contact-col'} style={{ flex: compact ? '1 1 360px' : '1 1 280px', minWidth: 0 }}>
          {!compact && (
            <p style={{ color: '#F2CF63', fontSize: 17, fontWeight: 700, margin: '0 0 16px' }}>{t(content.footer.contact as { bn: string; en: string })}</p>
          )}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 16, lineHeight: 1.6 }}>
            <span>{t(contact.address)}</span>
            <a href={contact.tel} style={{ color: '#fff', fontWeight: 600 }}>
              {t(contact.hotlineDisplay)}
            </a>
            {!compact && <span>{t(content.footer.paymentLine as { bn: string; en: string })}</span>}
          </div>
        </div>
      </div>
      <div
        style={{
          maxWidth: 1200,
          margin: compact ? '36px auto 0' : '48px auto 0',
          borderTop: '1px solid rgba(255,255,255,.14)',
          paddingTop: compact ? 20 : 22,
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          gap: 8,
          fontSize: 14,
        }}
      >
        <span>{t(brand.copyright)}</span>
        {!compact && <span>{brand.designCredit}</span>}
      </div>
    </footer>
  )
}

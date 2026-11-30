import { Link } from 'react-router-dom'
import { content, type NavLink } from '@/lib/content'
import { useLocale } from '@/i18n/LocaleContext'
import { formatNumber } from '@/lib/digits'
import { CartIcon } from '@/components/WhatsAppIcon'

interface HeaderProps {
  navItems: NavLink[]
  logoHref: string
  cartHref?: string
  cartCount?: number
}

export default function Header({ navItems, logoHref, cartHref = '#checkout', cartCount = 0 }: HeaderProps) {
  const { t, locale, toggleLocale } = useLocale()

  return (
    <header style={{ background: '#fff', borderBottom: '1px solid #EDE5CC' }}>
      <div
        style={{
          maxWidth: 1200,
          margin: '0 auto',
          padding: '8px 24px',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px 24px',
        }}
      >
        <Link to={logoHref} aria-label="Mughal Tea হোম">
          <img
            src={content.brand.logo as string}
            alt="Mughal Tea"
            style={{ height: 68, width: 'auto', display: 'block', borderRadius: 12 }}
          />
        </Link>
        <nav
          aria-label="প্রধান মেনু"
          style={{ display: 'flex', flexWrap: 'wrap', gap: '6px 30px', fontWeight: 600, fontSize: 16 }}
        >
          {navItems.map((item) =>
            item.href.startsWith('#') ? (
              <a key={item.href} className="nav" href={item.href} style={{ color: 'inherit', textDecoration: 'none' }}>
                {t(item.label)}
              </a>
            ) : (
              <Link key={item.href} className="nav" to={item.href} style={{ color: 'inherit', textDecoration: 'none' }}>
                {t(item.label)}
              </Link>
            ),
          )}
        </nav>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button
            type="button"
            onClick={toggleLocale}
            aria-pressed={locale === 'en'}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              background: '#0B1E4A',
              color: '#F2CF63',
              fontWeight: 600,
              fontSize: 15,
              padding: '0 16px',
              minHeight: 48,
              borderRadius: 999,
              border: 0,
              cursor: 'pointer',
            }}
          >
            <span style={{ opacity: locale === 'bn' ? 1 : 0.55 }}>বাংলা</span>
            <span aria-hidden="true" style={{ opacity: 0.6 }}>
              |
            </span>
            <span style={{ opacity: locale === 'en' ? 1 : 0.55 }}>EN</span>
          </button>
          <a
            href={cartHref}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              background: '#0B1E4A',
              color: '#F2CF63',
              fontWeight: 600,
              padding: '0 22px',
              minHeight: 48,
              borderRadius: 999,
            }}
          >
            <CartIcon />
            <span>
              {t(content.nav.cart)} (<span aria-live="polite">{formatNumber(cartCount, locale)}</span>)
            </span>
          </a>
        </div>
      </div>
    </header>
  )
}

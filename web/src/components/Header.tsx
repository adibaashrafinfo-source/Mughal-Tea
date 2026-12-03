import { useState } from 'react'
import { Link } from 'react-router-dom'
import { content, type NavLink } from '@/lib/content'
import { useLocale } from '@/i18n/LocaleContext'
import { formatNumber } from '@/lib/digits'
import { useCart } from '@/cart/CartContext'
import { useCheckoutModal } from '@/cart/CheckoutModalContext'
import { CartIcon } from '@/components/WhatsAppIcon'

interface HeaderProps {
  navItems: NavLink[]
  logoHref: string
  cartHref?: string
}

export default function Header({ navItems, logoHref }: HeaderProps) {
  const { t, locale, toggleLocale } = useLocale()
  const { totalCount } = useCart()
  const { openCheckout } = useCheckoutModal()
  const [menuOpen, setMenuOpen] = useState(false)

  const navLinks = navItems.map((item) =>
    item.href.startsWith('#') ? (
      <a key={item.href} className="nav" href={item.href} style={{ color: 'inherit', textDecoration: 'none' }} onClick={() => setMenuOpen(false)}>
        {t(item.label)}
      </a>
    ) : (
      <Link key={item.href} className="nav" to={item.href} style={{ color: 'inherit', textDecoration: 'none' }} onClick={() => setMenuOpen(false)}>
        {t(item.label)}
      </Link>
    ),
  )

  return (
    <header style={{ background: '#fff', borderBottom: '1px solid #EDE5CC' }}>
      <div
        className="mt-header-row"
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
            className="mt-header-logo"
            style={{ height: 68, width: 'auto', display: 'block', borderRadius: 12 }}
          />
        </Link>
        <nav aria-label="প্রধান মেনু" className={`mt-header-nav${menuOpen ? ' open' : ''}`}>
          {navLinks}
        </nav>
        <div className="mt-header-actions" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button
            type="button"
            onClick={toggleLocale}
            aria-pressed={locale === 'en'}
            className="mt-header-lang-pill"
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
            <span style={{ color: locale === 'bn' ? '#F2CF63' : '#C9D2EA' }}>বাংলা</span>
            <span aria-hidden="true" style={{ color: '#C9D2EA' }}>
              |
            </span>
            <span style={{ color: locale === 'en' ? '#F2CF63' : '#C9D2EA' }}>EN</span>
          </button>
          <a
            href="#checkout"
            onClick={(e) => {
              e.preventDefault()
              setMenuOpen(false)
              openCheckout()
            }}
            className="mt-header-cart-pill"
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
              whiteSpace: 'nowrap',
            }}
          >
            <CartIcon />
            <span>
              <span className="mt-header-pill-label">{t(content.nav.cart)} </span>(
              <span key={totalCount} className="mt-cart-bump" aria-live="polite">
                {formatNumber(totalCount, locale)}
              </span>
              )
            </span>
          </a>
          <button
            type="button"
            className="mt-hamburger"
            aria-label={menuOpen ? 'মেনু বন্ধ করুন' : 'মেনু খুলুন'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
            style={{ width: 44, height: 44, border: '1.5px solid #D9D2BE', borderRadius: 12, background: '#fff', cursor: 'pointer', alignItems: 'center', justifyContent: 'center' }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0B1E4A" strokeWidth={2} strokeLinecap="round" aria-hidden="true">
              {menuOpen ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </div>
    </header>
  )
}

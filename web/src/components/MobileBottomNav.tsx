import { content } from '@/lib/content'
import { useLocale } from '@/i18n/LocaleContext'
import { formatNumber } from '@/lib/digits'
import { useCart } from '@/cart/CartContext'
import { useCheckoutModal } from '@/cart/CheckoutModalContext'
import Icon from '@/components/Icon'

interface NavItem {
  href: string
  label: { bn: string; en: string }
  icon: keyof typeof content.icons
}

const ITEMS: NavItem[] = [
  { href: '/', label: content.ui.navHome, icon: 'home' },
  { href: '/#products', label: content.ui.navShop, icon: 'shop' },
]

export default function MobileBottomNav() {
  const { t, locale } = useLocale()
  const { totalCount } = useCart()
  const { openCheckout } = useCheckoutModal()

  return (
    <nav className="mt-bottom-nav" aria-label="মোবাইল নেভিগেশন">
      {ITEMS.map((item) => (
        <a key={item.href} href={item.href} className="mt-bottom-nav-item">
          <Icon name={item.icon} size={22} stroke="#F2CF63" strokeWidth={1.8} />
          <span>{t(item.label)}</span>
        </a>
      ))}
      <a
        href="#checkout"
        onClick={(e) => {
          e.preventDefault()
          openCheckout()
        }}
        className="mt-bottom-nav-item"
      >
        <Icon name="bolt" size={22} stroke="#F2CF63" strokeWidth={1.8} />
        <span>{t(content.ui.navOrder)}</span>
      </a>
      <a
        href="#checkout"
        onClick={(e) => {
          e.preventDefault()
          openCheckout()
        }}
        className="mt-bottom-nav-item"
        aria-label={t(content.nav.cart)}
      >
        <span className="mt-bottom-nav-cart-icon">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#F2CF63" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M3 4h2l2.4 12.2a2 2 0 002 1.8h8.2a2 2 0 002-1.8L21 8H6" />
            <circle cx="9" cy="20" r="1.4" fill="#F2CF63" stroke="none" />
            <circle cx="17" cy="20" r="1.4" fill="#F2CF63" stroke="none" />
          </svg>
          {totalCount > 0 && (
            <span key={totalCount} className="mt-bottom-nav-badge mt-cart-bump">
              {formatNumber(totalCount, locale)}
            </span>
          )}
        </span>
        <span>{t(content.nav.cart)}</span>
      </a>
    </nav>
  )
}

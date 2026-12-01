import { useEffect, useState, type ReactNode } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAdminAuth } from '@/admin/AdminAuthContext'
import { useAdminLocale } from '@/admin/i18n/AdminLocaleContext'
import AdminIcon from '@/admin/icons'
import { adminGetBadges } from '@/admin/api'
import { USE_MOCK } from '@/lib/api'

interface NavItem {
  key: string
  href: string
  icon: Parameters<typeof AdminIcon>[0]['name']
  labelKey: 'navDashboard' | 'navOrders' | 'navProducts' | 'navProductsShort' | 'navInventory' | 'navReports' | 'navCourier' | 'navSettings' | 'navProfile'
  badge?: 'pendingOrders' | 'lowStock'
}

const SIDEBAR_NAV: NavItem[] = [
  { key: 'dashboard', href: '/admin', icon: 'dashboard', labelKey: 'navDashboard' },
  { key: 'orders', href: '/admin/orders', icon: 'orders', labelKey: 'navOrders', badge: 'pendingOrders' },
  { key: 'products', href: '/admin/products', icon: 'products', labelKey: 'navProducts' },
  { key: 'inventory', href: '/admin/inventory', icon: 'inventory', labelKey: 'navInventory', badge: 'lowStock' },
  { key: 'reports', href: '/admin/reports', icon: 'reports', labelKey: 'navReports' },
  { key: 'courier', href: '/admin/courier', icon: 'courier', labelKey: 'navCourier' },
  { key: 'settings', href: '/admin/settings', icon: 'settings', labelKey: 'navSettings' },
  { key: 'profile', href: '/admin/profile', icon: 'profile', labelKey: 'navProfile' },
]

const TAB_NAV: NavItem[] = [
  { key: 'dashboard', href: '/admin', icon: 'dashboard', labelKey: 'navDashboard' },
  { key: 'orders', href: '/admin/orders', icon: 'orders', labelKey: 'navOrders', badge: 'pendingOrders' },
  { key: 'products', href: '/admin/products', icon: 'products', labelKey: 'navProductsShort' },
  { key: 'inventory', href: '/admin/inventory', icon: 'inventory', labelKey: 'navInventory', badge: 'lowStock' },
]

const SHEET_NAV: NavItem[] = [
  { key: 'reports', href: '/admin/reports', icon: 'reports', labelKey: 'navReports' },
  { key: 'courier', href: '/admin/courier', icon: 'courier', labelKey: 'navCourier' },
  { key: 'settings', href: '/admin/settings', icon: 'settings', labelKey: 'navSettings' },
  { key: 'profile', href: '/admin/profile', icon: 'profile', labelKey: 'navProfile' },
]

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('')
}

export default function AdminShell({ children }: { children: ReactNode }) {
  const { admin } = useAdminAuth()
  const { locale, setLocale, t, fmt } = useAdminLocale()
  const location = useLocation()
  const navigate = useNavigate()
  const [moreOpen, setMoreOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [badges, setBadges] = useState({ pendingOrders: 0, lowStock: 0 })

  useEffect(() => {
    let cancelled = false
    adminGetBadges()
      .then((res) => {
        if (!cancelled) setBadges({ pendingOrders: res.pendingOrders, lowStock: res.lowStock })
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [location.pathname])

  useEffect(() => {
    setMoreOpen(false)
  }, [location.pathname])

  useEffect(() => {
    if (!moreOpen) return
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setMoreOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [moreOpen])

  function isActive(href: string): boolean {
    if (href === '/admin') return location.pathname === '/admin' || location.pathname === '/admin/'
    return location.pathname.startsWith(href)
  }

  function badgeValue(badge?: NavItem['badge']): number {
    if (badge === 'pendingOrders') return badges.pendingOrders
    if (badge === 'lowStock') return badges.lowStock
    return 0
  }

  function submitSearch(e: React.FormEvent) {
    e.preventDefault()
    const q = search.trim()
    if (!q) return
    navigate(`/admin/orders?q=${encodeURIComponent(q)}`)
  }

  const avatarInitials = admin ? initials(admin.name) : ''

  return (
    <div className="ad">
      <aside className="sb" aria-label={t('adminMenu')}>
        <div className="sb-logo">
          <img src="/assets/logo.jpg" alt="Mughal Tea" />
          <div>
            <b>Mughal Tea</b>
            <span>{t('brandTag')}</span>
          </div>
        </div>
        {USE_MOCK && (
          <div style={{ margin: '10px 6px 0', padding: '6px 10px', borderRadius: 10, background: 'rgba(242,207,99,.14)', color: '#F2CF63', fontSize: 11.5, fontWeight: 700, letterSpacing: '.04em', textAlign: 'center' }}>
            DEMO MODE — sample data
          </div>
        )}
        <nav style={{ paddingTop: 14 }} aria-label={t('mainMenu')}>
          {SIDEBAR_NAV.map((item) => {
            const active = isActive(item.href)
            const badge = badgeValue(item.badge)
            return (
              <Link
                key={item.key}
                to={item.href}
                className={`nv${active ? ' on' : ''}`}
                aria-current={active ? 'page' : 'false'}
              >
                <AdminIcon name={item.icon} />
                <span>{t(item.labelKey)}</span>
                {badge > 0 && <span className="bd">{fmt(badge)}</span>}
              </Link>
            )
          })}
        </nav>
        <div className="sb-foot">
          <a
            href="/"
            className="btn full"
            style={{ background: 'transparent', borderColor: 'rgba(242,207,99,.4)', color: '#F2CF63', marginBottom: 12, minHeight: 42 }}
          >
            {t('viewSite')}
            <AdminIcon name="externalLink" size={16} strokeWidth={2} />
          </a>
          <Link to="/admin/profile" className="sb-me">
            <span className="av">{avatarInitials}</span>
            <span>
              <b style={{ display: 'block', fontSize: 15, fontWeight: 600 }}>{admin?.name}</b>
              <small style={{ color: '#9AA7CC' }}>{admin?.role === 'owner' ? t('roleOwner') : t('roleStaff')}</small>
            </span>
          </Link>
        </div>
      </aside>

      <main className="mn">
        <div className="tb">
          <div className="mob-only" style={{ alignItems: 'center', gap: 10 }}>
            <img src="/assets/logo.jpg" alt="Mughal Tea" style={{ height: 42, width: 'auto', borderRadius: 10, display: 'block' }} />
            {USE_MOCK && (
              <span style={{ padding: '4px 8px', borderRadius: 8, background: '#FBF1D4', color: '#6B5200', fontSize: 10.5, fontWeight: 700 }}>DEMO</span>
            )}
          </div>
          <div className="sp mob-only" />
          <form onSubmit={submitSearch} className="srch desk" aria-label={t('searchLabel')}>
            <AdminIcon name="search" size={18} strokeWidth={2} />
            <input
              type="search"
              placeholder={t('searchPlaceholder')}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </form>
          <div className="sp desk" />
          <div className="lang desk" role="group" aria-label={t('languageLabel')}>
            <button type="button" className={locale === 'bn' ? 'on' : ''} onClick={() => setLocale('bn')}>
              {t('bn')}
            </button>
            <button type="button" className={locale === 'en' ? 'on' : ''} onClick={() => setLocale('en')}>
              {t('en')}
            </button>
          </div>
          <Link to="/admin/inventory" className="ib" aria-label={t('lowStockAlertsLabel')}>
            <AdminIcon name="bell" size={21} strokeWidth={1.9} />
            {badges.lowStock > 0 && <span className="dot">{fmt(badges.lowStock)}</span>}
          </Link>
          <Link
            to="/admin/profile"
            className="ib mob-only"
            aria-label={t('profileLabel')}
            style={{ background: '#F2CF63', borderColor: '#F2CF63', font: "700 14px 'Hind Siliguri',sans-serif", placeItems: 'center', justifyContent: 'center' }}
          >
            {avatarInitials}
          </Link>
        </div>

        {children}
      </main>

      {moreOpen && <div className="scrim" onClick={() => setMoreOpen(false)} />}
      {moreOpen && (
        <div className="sheet" role="dialog" aria-label={t('moreMenu')}>
          <div className="grab" />
          {SHEET_NAV.map((item) => {
            const active = isActive(item.href)
            return (
              <Link
                key={item.key}
                to={item.href}
                className={`nv${active ? ' on' : ''}`}
                onClick={() => setMoreOpen(false)}
              >
                <AdminIcon name={item.icon} />
                <span>{t(item.labelKey)}</span>
              </Link>
            )
          })}
          <a href="/" className="nv" style={{ color: '#0B1E4A', background: '#FBF1D4', marginTop: 8 }}>
            <AdminIcon name="externalLink" size={18} />
            <span>{t('viewSite')}</span>
          </a>
        </div>
      )}

      <nav className="tabbar" aria-label={t('bottomMenu')}>
        {TAB_NAV.map((item) => {
          const active = isActive(item.href) && !moreOpen
          const badge = badgeValue(item.badge)
          return (
            <Link key={item.key} to={item.href} className={active ? 'on' : ''} aria-current={active ? 'page' : 'false'}>
              <AdminIcon name={item.icon} size={22} />
              <span>{t(item.labelKey)}</span>
              {badge > 0 && <span className="bd">{fmt(badge)}</span>}
            </Link>
          )
        })}
        <button type="button" className={moreOpen ? 'on' : ''} onClick={() => setMoreOpen((v) => !v)}>
          <AdminIcon name="dots" size={22} />
          <span>{t('navMore')}</span>
        </button>
      </nav>
    </div>
  )
}

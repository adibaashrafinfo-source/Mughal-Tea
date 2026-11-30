import { type ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAdminAuth } from '@/admin/AdminAuthContext'

const NAV = [
  { href: '/admin', label: 'Dashboard' },
  { href: '/admin/orders', label: 'Orders' },
  { href: '/admin/products', label: 'Products' },
  { href: '/admin/zones', label: 'Zones & Settings' },
  { href: '/admin/blocked-phones', label: 'Blocked phones' },
]

export default function AdminLayout({ children }: { children: ReactNode }) {
  const { admin, logout } = useAdminAuth()
  const location = useLocation()

  return (
    <div style={{ minHeight: '100vh', display: 'flex', fontFamily: "'Hind Siliguri', sans-serif", background: '#F4EEDC' }}>
      <aside style={{ width: 220, flex: 'none', background: '#0B1E4A', color: '#fff', padding: '24px 16px', display: 'flex', flexDirection: 'column', gap: 4 }}>
        <div style={{ color: '#F2CF63', fontWeight: 700, fontSize: 18, marginBottom: 24, padding: '0 8px' }}>Mughal Tea Admin</div>
        {NAV.map((item) => {
          const active = location.pathname === item.href
          return (
            <Link
              key={item.href}
              to={item.href}
              style={{
                padding: '10px 12px',
                borderRadius: 10,
                color: active ? '#0B1E4A' : '#E6EBF8',
                background: active ? '#F2CF63' : 'transparent',
                fontWeight: active ? 700 : 500,
                textDecoration: 'none',
                fontSize: 15,
              }}
            >
              {item.label}
            </Link>
          )
        })}
      </aside>
      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        <header style={{ background: '#fff', borderBottom: '1px solid #EDE5CC', padding: '14px 28px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ color: '#5B6784', fontSize: 14 }}>Signed in as {admin?.name} ({admin?.role})</div>
          <button
            type="button"
            onClick={() => void logout()}
            style={{ border: '1.5px solid #D9D2BE', background: '#fff', color: '#0B1E4A', fontWeight: 600, fontSize: 14, padding: '8px 16px', borderRadius: 10, cursor: 'pointer' }}
          >
            Log out
          </button>
        </header>
        <main style={{ flex: 1, padding: 28, overflow: 'auto' }}>{children}</main>
      </div>
    </div>
  )
}

import { Helmet } from 'react-helmet-async'
import { Route, Routes } from 'react-router-dom'
import { AdminAuthProvider, useAdminAuth } from '@/admin/AdminAuthContext'
import { AdminLocaleProvider } from '@/admin/i18n/AdminLocaleContext'
import { ToastProvider } from '@/admin/components/Toast'
import AdminShell from '@/admin/components/AdminShell'
import Login from '@/admin/pages/Login'
import Dashboard from '@/admin/pages/Dashboard'
import Orders from '@/admin/pages/Orders'
import OrderDetail from '@/admin/pages/OrderDetail'
import Products from '@/admin/pages/Products'
import Inventory from '@/admin/pages/Inventory'
import Reports from '@/admin/pages/Reports'
import Courier from '@/admin/pages/Courier'
import Settings from '@/admin/pages/Settings'
import Profile from '@/admin/pages/Profile'
import './admin.css'

function AdminGate() {
  const { admin, loading } = useAdminAuth()

  if (loading) {
    return <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Loading…</div>
  }

  if (!admin) {
    return <Login />
  }

  return (
    <AdminShell>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="orders" element={<Orders />} />
        <Route path="orders/:id" element={<OrderDetail />} />
        <Route path="products" element={<Products />} />
        <Route path="inventory" element={<Inventory />} />
        <Route path="reports" element={<Reports />} />
        <Route path="courier" element={<Courier />} />
        <Route path="settings" element={<Settings />} />
        <Route path="profile" element={<Profile />} />
      </Routes>
    </AdminShell>
  )
}

export default function AdminApp() {
  return (
    <>
      <Helmet>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>
      <AdminLocaleProvider>
        <ToastProvider>
          <AdminAuthProvider>
            <AdminGate />
          </AdminAuthProvider>
        </ToastProvider>
      </AdminLocaleProvider>
    </>
  )
}

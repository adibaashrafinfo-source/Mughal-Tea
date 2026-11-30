import { Route, Routes } from 'react-router-dom'
import { AdminAuthProvider, useAdminAuth } from '@/admin/AdminAuthContext'
import AdminLayout from '@/admin/components/AdminLayout'
import Login from '@/admin/pages/Login'
import Dashboard from '@/admin/pages/Dashboard'
import Orders from '@/admin/pages/Orders'
import OrderDetail from '@/admin/pages/OrderDetail'
import Products from '@/admin/pages/Products'
import Zones from '@/admin/pages/Zones'
import BlockedPhones from '@/admin/pages/BlockedPhones'

function AdminGate() {
  const { admin, loading } = useAdminAuth()

  if (loading) {
    return <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Loading…</div>
  }

  if (!admin) {
    return <Login />
  }

  return (
    <AdminLayout>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="orders" element={<Orders />} />
        <Route path="orders/:id" element={<OrderDetail />} />
        <Route path="products" element={<Products />} />
        <Route path="zones" element={<Zones />} />
        <Route path="blocked-phones" element={<BlockedPhones />} />
      </Routes>
    </AdminLayout>
  )
}

export default function AdminApp() {
  return (
    <AdminAuthProvider>
      <AdminGate />
    </AdminAuthProvider>
  )
}

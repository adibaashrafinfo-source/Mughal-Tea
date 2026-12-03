import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import Landing from '@/pages/Landing'
import ProductPage from '@/pages/ProductPage'
import OrderSuccess from '@/pages/OrderSuccess'
import PolicyPage from '@/pages/PolicyPage'
import CheckoutModal from '@/components/CheckoutModal'

const AdminApp = lazy(() => import('@/admin/AdminApp'))

export default function App() {
  return (
    <>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/product/:slug" element={<ProductPage />} />
        <Route path="/order-success/:orderNo" element={<OrderSuccess />} />
        <Route path="/privacy" element={<PolicyPage slug="privacy" />} />
        <Route path="/terms" element={<PolicyPage slug="terms" />} />
        <Route path="/refund" element={<PolicyPage slug="refund" />} />
        <Route path="/shipping" element={<PolicyPage slug="shipping" />} />
        <Route
          path="/admin/*"
          element={
            <Suspense fallback={null}>
              <AdminApp />
            </Suspense>
          }
        />
      </Routes>
      <CheckoutModal />
    </>
  )
}

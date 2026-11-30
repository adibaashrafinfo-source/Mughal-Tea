import { Route, Routes } from 'react-router-dom'
import Landing from '@/pages/Landing'
import ProductPage from '@/pages/ProductPage'
import OrderSuccess from '@/pages/OrderSuccess'
import PolicyPage from '@/pages/PolicyPage'
import AdminApp from '@/admin/AdminApp'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/product/:slug" element={<ProductPage />} />
      <Route path="/order-success/:orderNo" element={<OrderSuccess />} />
      <Route
        path="/privacy"
        element={<PolicyPage titleBn="প্রাইভেসি পলিসি" titleEn="Privacy Policy" />}
      />
      <Route
        path="/terms"
        element={<PolicyPage titleBn="শর্তাবলি" titleEn="Terms & Conditions" />}
      />
      <Route
        path="/refund"
        element={<PolicyPage titleBn="রিফান্ড ও রিটার্ন" titleEn="Refund & Return" />}
      />
      <Route
        path="/shipping"
        element={<PolicyPage titleBn="শিপিং পলিসি" titleEn="Shipping Policy" />}
      />
      <Route path="/admin/*" element={<AdminApp />} />
    </Routes>
  )
}

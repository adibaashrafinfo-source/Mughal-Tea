import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { HelmetProvider } from 'react-helmet-async'
import { LocaleProvider } from '@/i18n/LocaleContext'
import { CartProvider } from '@/cart/CartContext'
import { PricingProvider } from '@/data/PricingContext'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HelmetProvider>
      <LocaleProvider>
        <PricingProvider>
          <CartProvider>
            <BrowserRouter>
              <App />
            </BrowserRouter>
          </CartProvider>
        </PricingProvider>
      </LocaleProvider>
    </HelmetProvider>
  </StrictMode>,
)

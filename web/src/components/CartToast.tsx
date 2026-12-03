import { useEffect } from 'react'
import { content } from '@/lib/content'
import { useLocale } from '@/i18n/LocaleContext'
import { useCart } from '@/cart/CartContext'
import { useCheckoutModal } from '@/cart/CheckoutModalContext'
import { CartIcon } from '@/components/WhatsAppIcon'

interface CartToastProps {
  cartHref?: string
}

export default function CartToast(_props: CartToastProps) {
  const { t } = useLocale()
  const { toast, dismissToast } = useCart()
  const { openCheckout } = useCheckoutModal()

  useEffect(() => {
    if (!toast) return
    const id = window.setTimeout(dismissToast, 3200)
    return () => window.clearTimeout(id)
  }, [toast, dismissToast])

  if (!toast) return null

  return (
    <div
      key={toast.key}
      role="status"
      aria-live="polite"
      className="mt-cart-toast"
      style={{
        position: 'fixed',
        left: '50%',
        bottom: 24,
        zIndex: 60,
        transform: 'translateX(-50%)',
        background: '#0B1E4A',
        borderRadius: 24,
        boxShadow: '0 16px 40px rgba(7,20,47,.35)',
        width: 'max-content',
        maxWidth: 'calc(100vw - 32px)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 34px 12px 18px', color: '#F2CF63' }}>
        <span style={{ flex: 'none', display: 'flex' }}>
          <CartIcon />
        </span>
        <span style={{ fontWeight: 600, fontSize: 14, flex: '1 1 auto', minWidth: 100 }}>{toast.label}</span>
        <a
          href="#checkout"
          onClick={(e) => {
            e.preventDefault()
            dismissToast()
            openCheckout()
          }}
          style={{
            flex: 'none',
            background: '#F2CF63',
            color: '#0B1E4A',
            fontWeight: 700,
            fontSize: 13,
            padding: '8px 16px',
            borderRadius: 999,
            whiteSpace: 'nowrap',
          }}
        >
          {t(content.ui.viewCart)}
        </a>
      </div>
      <button
        type="button"
        onClick={dismissToast}
        aria-label="বন্ধ করুন"
        style={{
          position: 'absolute',
          top: 6,
          right: 6,
          width: 24,
          height: 24,
          border: 0,
          borderRadius: '50%',
          background: 'rgba(255,255,255,.12)',
          color: '#F2CF63',
          fontSize: 16,
          cursor: 'pointer',
          lineHeight: 1,
        }}
      >
        ×
      </button>
    </div>
  )
}

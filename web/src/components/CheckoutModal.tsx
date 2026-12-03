import { useEffect, useRef } from 'react'
import { content, type Localized } from '@/lib/content'
import { useLocale } from '@/i18n/LocaleContext'
import { useCheckoutModal } from '@/cart/CheckoutModalContext'
import CheckoutFormCard from '@/sections/CheckoutFormCard'

type CheckoutHeading = { eyebrow: Localized; title: Localized }

export default function CheckoutModal() {
  const { isOpen, closeCheckout } = useCheckoutModal()
  const { t } = useLocale()
  const copy = content.checkout as unknown as CheckoutHeading
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!isOpen) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeCheckout()
    }
    window.addEventListener('keydown', onKey)

    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKey)
    }
  }, [isOpen, closeCheckout])

  if (!isOpen) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t(copy.title)}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) closeCheckout()
      }}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 75,
        background: 'rgba(7,20,47,.55)',
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'center',
        padding: '24px 16px',
        overflowY: 'auto',
      }}
    >
      <div
        className="mt-order-success-card"
        style={{
          position: 'relative',
          width: '100%',
          maxWidth: 1040,
          background: '#F4EEDC',
          borderRadius: 28,
          padding: '40px 24px 32px',
          border: '1px solid #EDE5CC',
          boxShadow: '0 30px 70px rgba(7,20,47,.35)',
        }}
      >
        <button
          ref={closeRef}
          type="button"
          onClick={closeCheckout}
          aria-label="বন্ধ করুন"
          style={{
            position: 'absolute',
            top: 16,
            right: 16,
            width: 40,
            height: 40,
            borderRadius: '50%',
            border: '1.5px solid #D9D2BE',
            background: '#fff',
            color: '#0B1E4A',
            fontSize: 20,
            cursor: 'pointer',
            lineHeight: 1,
            zIndex: 1,
          }}
        >
          ×
        </button>
        <div style={{ textAlign: 'center', padding: '0 48px' }}>
          <div style={{ color: '#8A6200', fontWeight: 700, fontSize: 15, letterSpacing: '.1em' }}>{t(copy.eyebrow)}</div>
          <h2 style={{ fontFamily: "'Noto Serif Bengali',serif", fontWeight: 800, fontSize: 32, lineHeight: 1.3, margin: '10px 0 0', color: '#0B1E4A' }}>
            {t(copy.title)}
          </h2>
        </div>
        <div style={{ marginTop: 32 }}>
          <CheckoutFormCard onOrderPlacedClose={closeCheckout} />
        </div>
      </div>
    </div>
  )
}

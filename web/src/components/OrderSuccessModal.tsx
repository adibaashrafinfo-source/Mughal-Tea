import { useEffect, useRef } from 'react'
import { content, type Localized } from '@/lib/content'
import { useLocale } from '@/i18n/LocaleContext'

interface OrderSuccessModalProps {
  orderNo: string
  onClose: () => void
}

export default function OrderSuccessModal({ orderNo, onClose }: OrderSuccessModalProps) {
  const { t } = useLocale()
  const copy = (content.checkout as { success: { title: Localized; text: Localized; orderNo: Localized; again: Localized } }).success
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)

    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKey)
    }
  }, [onClose])

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t(copy.title)}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 80,
        background: 'rgba(7,20,47,.55)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
      }}
    >
      <div
        className="mt-order-success-card"
        style={{
          position: 'relative',
          width: '100%',
          maxWidth: 480,
          background: '#fff',
          borderRadius: 28,
          padding: '48px 36px 40px',
          border: '1px solid #EDE5CC',
          textAlign: 'center',
          boxShadow: '0 30px 70px rgba(7,20,47,.35)',
        }}
      >
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="বন্ধ করুন"
          style={{
            position: 'absolute',
            top: 16,
            right: 16,
            width: 36,
            height: 36,
            borderRadius: '50%',
            border: '1.5px solid #D9D2BE',
            background: '#fff',
            color: '#0B1E4A',
            fontSize: 18,
            cursor: 'pointer',
            lineHeight: 1,
          }}
        >
          ×
        </button>
        <span style={{ display: 'inline-flex', width: 64, height: 64, borderRadius: '50%', background: '#0B1E4A', alignItems: 'center', justifyContent: 'center' }}>
          <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#F2CF63" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 12l5 5 9-10" />
          </svg>
        </span>
        <h3 style={{ fontFamily: "'Noto Serif Bengali',serif", fontWeight: 800, fontSize: 28, margin: '20px 0 0', color: '#0B1E4A' }}>{t(copy.title)}</h3>
        <p style={{ fontSize: 16, color: '#5B6784', margin: '10px 0 0' }}>{t(copy.text)}</p>
        <p style={{ fontSize: 18, fontWeight: 700, color: '#0B1E4A', margin: '18px 0 0' }}>
          {t(copy.orderNo)}: <span style={{ color: '#8A6200' }}>{orderNo}</span>
        </p>
        <button
          type="button"
          onClick={onClose}
          style={{ marginTop: 24, minHeight: 52, padding: '0 32px', borderRadius: 14, border: 0, background: '#D9A520', color: '#0B1E4A', fontWeight: 700, fontSize: 16, cursor: 'pointer' }}
        >
          {t(copy.again)}
        </button>
      </div>
    </div>
  )
}

import { content } from '@/lib/content'
import { useLocale } from '@/i18n/LocaleContext'
import { WhatsAppBadge } from '@/components/WhatsAppIcon'

export default function WhatsAppFloat() {
  const { t } = useLocale()
  return (
    <a
      href={content.contact.whatsapp as string}
      aria-label="হোয়াটসঅ্যাপে মেসেজ করুন"
      className="mt-whatsapp-float"
      style={{
        position: 'fixed',
        right: 24,
        bottom: 24,
        zIndex: 50,
        display: 'flex',
        alignItems: 'center',
        gap: 12,
      }}
    >
      <span
        className="mt-bob hidden-under-480"
        style={{
          background: '#fff',
          color: '#0B1E4A',
          fontWeight: 600,
          fontSize: 15,
          padding: '10px 18px',
          borderRadius: 999,
          boxShadow: '0 10px 30px rgba(7,20,47,.25)',
        }}
      >
        {t(content.ui.whatsappFloat)}
      </span>
      <span style={{ position: 'relative', width: 64, height: 64, display: 'block' }}>
        <span className="mt-pulse" style={{ position: 'absolute', inset: 0, borderRadius: '50%', background: '#25D366' }} />
        <span
          className="mt-pulse"
          style={{ position: 'absolute', inset: 0, borderRadius: '50%', background: '#25D366', animationDelay: '1s' }}
        />
        <span
          style={{
            position: 'absolute',
            inset: 0,
            borderRadius: '50%',
            background: '#25D366',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 10px 26px rgba(37,211,102,.5)',
          }}
        >
          <WhatsAppBadge />
        </span>
      </span>
    </a>
  )
}

import { useParams } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { content } from '@/lib/content'
import { useLocale } from '@/i18n/LocaleContext'
import AnnouncementBar from '@/components/AnnouncementBar'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import WhatsAppFloat from '@/components/WhatsAppFloat'
import MobileBottomNav from '@/components/MobileBottomNav'

export default function OrderSuccess() {
  const { orderNo } = useParams<{ orderNo: string }>()
  const { t } = useLocale()
  const copy = content.checkout.success as { title: { bn: string; en: string }; orderNo: { bn: string; en: string }; again: { bn: string; en: string } }

  return (
    <div style={{ width: '100%', minWidth: 320, background: '#FBF7EC', overflowX: 'hidden' }}>
      <Helmet>
        <title>{t(copy.title)} | Mughal Tea</title>
        <meta name="robots" content="noindex" />
      </Helmet>
      <AnnouncementBar />
      <Header navItems={content.nav.landing} logoHref="/" />
      <main style={{ maxWidth: 560, margin: '0 auto', padding: '88px 24px', textAlign: 'center' }}>
        <h1 style={{ fontFamily: "'Noto Serif Bengali',serif", fontWeight: 800, fontSize: 28, color: '#0B1E4A', margin: 0 }}>{t(copy.title)}</h1>
        <p style={{ fontSize: 18, fontWeight: 700, color: '#0B1E4A', marginTop: 16 }}>
          {t(copy.orderNo)}: <span style={{ color: '#8A6200' }}>{orderNo}</span>
        </p>
        <a
          href="/"
          style={{ display: 'inline-flex', marginTop: 24, minHeight: 52, padding: '0 32px', alignItems: 'center', borderRadius: 14, background: '#D9A520', color: '#0B1E4A', fontWeight: 700, fontSize: 16, textDecoration: 'none' }}
        >
          {t(copy.again)}
        </a>
      </main>
      <Footer />
      <WhatsAppFloat />
      <MobileBottomNav />
    </div>
  )
}

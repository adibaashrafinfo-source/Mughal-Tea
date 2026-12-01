import { Helmet } from 'react-helmet-async'
import { content } from '@/lib/content'
import { useLocale } from '@/i18n/LocaleContext'
import { canonicalUrl } from '@/lib/seo'
import { POLICY_PAGES, type PolicyPageContent } from '@/lib/policyContent'
import AnnouncementBar from '@/components/AnnouncementBar'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import WhatsAppFloat from '@/components/WhatsAppFloat'
import MobileBottomNav from '@/components/MobileBottomNav'

interface PolicyPageProps {
  slug: PolicyPageContent['slug']
}

export default function PolicyPage({ slug }: PolicyPageProps) {
  const { t } = useLocale()
  const policy = POLICY_PAGES[slug]
  const title = `${t(policy.title)} | Mughal Tea`

  return (
    <div style={{ width: '100%', minWidth: 320, background: '#FBF7EC', overflowX: 'hidden' }}>
      <Helmet>
        <title>{title}</title>
        <link rel="canonical" href={canonicalUrl(`/${slug}`)} />
        <meta name="robots" content="noindex" />
      </Helmet>
      <AnnouncementBar />
      <Header navItems={content.nav.landing} logoHref="/" />
      <main style={{ maxWidth: 780, margin: '0 auto', padding: '56px 24px 88px' }}>
        <h1 style={{ fontFamily: "'Noto Serif Bengali',serif", fontWeight: 800, fontSize: 36, color: '#0B1E4A', margin: '0 0 20px' }}>{t(policy.title)}</h1>
        <div
          style={{
            background: '#FBF1D4',
            border: '1px solid #E4DCC3',
            borderRadius: 14,
            padding: '14px 18px',
            fontSize: 14,
            color: '#8A6200',
            fontWeight: 600,
            marginBottom: 28,
          }}
        >
          {t({
            bn: 'এই পাতাটি একটি সাধারণ টেমপ্লেট — চূড়ান্ত প্রকাশের আগে ক্লায়েন্টের পর্যালোচনা প্রয়োজন।',
            en: 'This page is a general template — pending the client’s review before final publication.',
          })}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, fontSize: 17, lineHeight: 1.8, color: '#3A4663' }}>
          {policy.paragraphs.map((para, i) => (
            <p key={i} style={{ margin: 0 }}>
              {t(para)}
            </p>
          ))}
        </div>
      </main>
      <Footer />
      <WhatsAppFloat />
      <MobileBottomNav />
    </div>
  )
}

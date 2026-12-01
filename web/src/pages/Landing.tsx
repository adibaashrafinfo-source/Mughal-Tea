import { Helmet } from 'react-helmet-async'
import { content, type Localized } from '@/lib/content'
import { useLocale } from '@/i18n/LocaleContext'
import { canonicalUrl, localBusinessJsonLd, organizationJsonLd } from '@/lib/seo'
import AnnouncementBar from '@/components/AnnouncementBar'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import WhatsAppFloat from '@/components/WhatsAppFloat'
import CartToast from '@/components/CartToast'
import MobileBottomNav from '@/components/MobileBottomNav'
import HeroSection from '@/sections/HeroSection'
import TrustStrip from '@/sections/TrustStrip'
import ProductsSection from '@/sections/ProductsSection'
import CompareSection from '@/sections/CompareSection'
import BrandSection from '@/sections/BrandSection'
import FacilitySection from '@/sections/FacilitySection'
import WhySection from '@/sections/WhySection'
import CheckoutSection from '@/sections/CheckoutSection'
import DealerCta from '@/sections/DealerCta'

export default function Landing() {
  const { t } = useLocale()
  const seo = content.seo.home as { title: Localized; description: Localized }

  return (
    <div style={{ width: '100%', minWidth: 320, background: '#FBF7EC', overflowX: 'hidden' }}>
      <Helmet>
        <title>{t(seo.title)}</title>
        <meta name="description" content={t(seo.description)} />
        <link rel="canonical" href={canonicalUrl('/')} />
        <meta property="og:title" content={t(seo.title)} />
        <meta property="og:description" content={t(seo.description)} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={canonicalUrl('/')} />
        <script type="application/ld+json">{JSON.stringify(organizationJsonLd())}</script>
        <script type="application/ld+json">{JSON.stringify(localBusinessJsonLd())}</script>
      </Helmet>
      <AnnouncementBar />
      <Header navItems={content.nav.landing} logoHref="/" />
      <main>
        <HeroSection />
        <TrustStrip />
        <ProductsSection />
        <CompareSection />
        <BrandSection />
        <FacilitySection />
        <WhySection />
        <CheckoutSection />
        <DealerCta />
      </main>
      <Footer />
      <WhatsAppFloat />
      <CartToast />
      <MobileBottomNav />
    </div>
  )
}

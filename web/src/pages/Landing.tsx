import { content } from '@/lib/content'
import AnnouncementBar from '@/components/AnnouncementBar'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import WhatsAppFloat from '@/components/WhatsAppFloat'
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
  return (
    <div style={{ width: '100%', minWidth: 320, background: '#FBF7EC', overflowX: 'hidden' }}>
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
    </div>
  )
}

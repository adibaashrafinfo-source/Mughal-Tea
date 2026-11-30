import { useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { content, getProductBySlug } from '@/lib/content'
import AnnouncementBar from '@/components/AnnouncementBar'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import WhatsAppFloat from '@/components/WhatsAppFloat'
import ProductBreadcrumbTabs from '@/sections/product/ProductBreadcrumbTabs'
import ProductHero from '@/sections/product/ProductHero'
import ProductDetailsCards from '@/sections/product/ProductDetailsCards'
import ProductBenefits from '@/sections/product/ProductBenefits'
import ProductFacilityStrip from '@/sections/product/ProductFacilityStrip'
import ProductCompareCards from '@/sections/product/ProductCompareCards'
import ProductCtaBand from '@/sections/product/ProductCtaBand'

export default function ProductPage() {
  const { slug } = useParams<{ slug: string }>()
  const product = slug ? getProductBySlug(slug) : undefined

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [slug])

  if (!product) {
    return <main style={{ padding: 48, textAlign: 'center' }}>Product not found.</main>
  }

  return (
    <div style={{ width: '100%', minWidth: 320, background: '#FBF7EC', overflowX: 'hidden' }}>
      <AnnouncementBar />
      <Header navItems={content.nav.product} logoHref="/" cartHref="/#checkout" />
      <main>
        <ProductBreadcrumbTabs product={product} />
        <ProductHero product={product} />
        <ProductDetailsCards product={product} />
        <ProductBenefits product={product} />
        <ProductFacilityStrip />
        <ProductCompareCards product={product} />
        <ProductCtaBand product={product} />
      </main>
      <Footer compact />
      <WhatsAppFloat />
    </div>
  )
}

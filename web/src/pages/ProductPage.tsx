import { useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { content, getProductBySlug } from '@/lib/content'
import { useLocale } from '@/i18n/LocaleContext'
import { canonicalUrl, productJsonLd } from '@/lib/seo'
import AnnouncementBar from '@/components/AnnouncementBar'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import WhatsAppFloat from '@/components/WhatsAppFloat'
import CartToast from '@/components/CartToast'
import MobileBottomNav from '@/components/MobileBottomNav'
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
  const { t, locale } = useLocale()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [slug])

  if (!product) {
    return <main style={{ padding: 48, textAlign: 'center' }}>Product not found.</main>
  }

  const title = `${product.name} — ${t(product.headline)} | Mughal Tea`
  const description = t(product.subtitle)
  const url = canonicalUrl(`/product/${product.slug}`)

  return (
    <div style={{ width: '100%', minWidth: 320, background: '#FBF7EC', overflowX: 'hidden' }}>
      <Helmet>
        <title>{title}</title>
        <meta name="description" content={description} />
        <link rel="canonical" href={url} />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={description} />
        <meta property="og:type" content="product" />
        <meta property="og:url" content={url} />
        <meta property="og:image" content={canonicalUrl(product.image)} />
        <script type="application/ld+json">{JSON.stringify(productJsonLd(product, locale))}</script>
      </Helmet>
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
      <CartToast cartHref="/#checkout" />
      <MobileBottomNav />
    </div>
  )
}

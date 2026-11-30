import { useParams } from 'react-router-dom'
import { getProductBySlug } from '@/lib/content'

export default function ProductPage() {
  const { slug } = useParams<{ slug: string }>()
  const product = slug ? getProductBySlug(slug) : undefined

  if (!product) {
    return <main className="p-8">Product not found.</main>
  }

  return (
    <main className="min-h-screen bg-cream-pure p-8 text-navy">
      <h1 className="text-2xl font-heading-en">{product.name}</h1>
      <p className="text-sm text-navy/70">
        Product page will be built in Phase 3 against design-reference/product-{product.id}.reference.html.
      </p>
    </main>
  )
}

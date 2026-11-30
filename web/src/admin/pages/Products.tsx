import { useEffect, useState } from 'react'
import { adminListProducts, adminListVariants, adminUpdateProduct, adminUpdateVariant, type AdminProduct, type AdminVariant } from '@/admin/api'

export default function Products() {
  const [products, setProducts] = useState<AdminProduct[]>([])
  const [variants, setVariants] = useState<AdminVariant[]>([])
  const [savingId, setSavingId] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)

  const load = () => {
    Promise.all([adminListProducts(), adminListVariants()])
      .then(([p, v]) => {
        setProducts(p.products)
        setVariants(v.variants)
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load products'))
  }

  useEffect(load, [])

  const toggleActive = async (product: AdminProduct) => {
    setSavingId(product.id)
    try {
      await adminUpdateProduct(product.id, { isActive: product.is_active ? 0 : 1 })
      load()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Update failed')
    } finally {
      setSavingId(null)
    }
  }

  const saveSortOrder = async (product: AdminProduct, sortOrder: number) => {
    setSavingId(product.id)
    try {
      await adminUpdateProduct(product.id, { sortOrder })
      load()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Update failed')
    } finally {
      setSavingId(null)
    }
  }

  const saveVariantField = async (variant: AdminVariant, patch: { price?: number; stockQty?: number | null }) => {
    try {
      await adminUpdateVariant(variant.id, patch)
      load()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Update failed')
    }
  }

  return (
    <div>
      <h1 style={{ fontSize: 24, color: '#0B1E4A', margin: '0 0 20px' }}>Products</h1>
      {error && <p style={{ color: '#B3261E' }}>{error}</p>}

      {products.map((product) => {
        const productVariants = variants.filter((v) => v.product_id === product.id).sort((a, b) => a.size_grams - b.size_grams)
        return (
          <div key={product.id} style={{ background: '#fff', border: '1px solid #EDE5CC', borderRadius: 16, padding: 20, marginBottom: 16, display: 'flex', gap: 20, flexWrap: 'wrap' }}>
            <img src={product.image_url} alt="" style={{ width: 80, height: 80, objectFit: 'contain', background: '#FBF7EC', borderRadius: 12 }} />
            <div style={{ flex: '1 1 260px' }}>
              <h2 style={{ fontSize: 17, color: '#0B1E4A', margin: 0 }}>{product.name}</h2>
              <p style={{ fontSize: 14, color: '#5B6784', margin: '4px 0' }}>{product.headline_bn}</p>
              <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginTop: 8 }}>
                <label style={{ fontSize: 13, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <input type="checkbox" checked={Boolean(product.is_active)} disabled={savingId === product.id} onChange={() => toggleActive(product)} />
                  Active
                </label>
                <label style={{ fontSize: 13, display: 'flex', alignItems: 'center', gap: 6 }}>
                  Sort order
                  <input
                    type="number"
                    defaultValue={product.sort_order}
                    onBlur={(e) => saveSortOrder(product, Number(e.target.value))}
                    style={{ width: 60, minHeight: 32, padding: '0 8px', border: '1.5px solid #D9D2BE', borderRadius: 8 }}
                  />
                </label>
              </div>
            </div>
            <table style={{ flex: '1 1 320px', borderCollapse: 'collapse', fontSize: 13 }}>
              <thead>
                <tr style={{ textAlign: 'left', color: '#5B6784' }}>
                  <th style={{ padding: '4px 8px' }}>Size</th>
                  <th style={{ padding: '4px 8px' }}>Price (৳)</th>
                  <th style={{ padding: '4px 8px' }}>Stock</th>
                </tr>
              </thead>
              <tbody>
                {productVariants.map((variant) => (
                  <tr key={variant.id}>
                    <td style={{ padding: '4px 8px' }}>{variant.size_grams}g</td>
                    <td style={{ padding: '4px 8px' }}>
                      <input
                        type="number"
                        step="0.01"
                        defaultValue={variant.price}
                        onBlur={(e) => saveVariantField(variant, { price: Number(e.target.value) })}
                        style={{ width: 90, minHeight: 32, padding: '0 8px', border: '1.5px solid #D9D2BE', borderRadius: 8 }}
                      />
                    </td>
                    <td style={{ padding: '4px 8px' }}>
                      <input
                        type="number"
                        defaultValue={variant.stock_qty ?? ''}
                        placeholder="∞"
                        onBlur={(e) => saveVariantField(variant, { stockQty: e.target.value === '' ? null : Number(e.target.value) })}
                        style={{ width: 70, minHeight: 32, padding: '0 8px', border: '1.5px solid #D9D2BE', borderRadius: 8 }}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      })}
    </div>
  )
}

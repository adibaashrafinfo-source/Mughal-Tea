import { useEffect, useMemo, useState } from 'react'
import {
  adminListProducts,
  adminListVariants,
  adminUpdateProduct,
  adminUpdateVariant,
  type AdminProduct,
  type AdminVariant,
} from '@/admin/api'
import { useAdminLocale } from '@/admin/i18n/AdminLocaleContext'
import { useToast } from '@/admin/components/Toast'
import Toggle from '@/admin/components/Toggle'
import { stockStatus } from '@/admin/lib/status'

const STATUS_CHIP: Record<string, string> = { ok: 'c-ok', low: 'c-low', out: 'c-out' }
const STATUS_LABEL_KEY: Record<string, 'statusAdequate' | 'statusLow' | 'statusOut'> = {
  ok: 'statusAdequate',
  low: 'statusLow',
  out: 'statusOut',
}

function themeTint(themeJson: string | null): string {
  if (!themeJson) return '#FBF7EC'
  try {
    const parsed = JSON.parse(themeJson) as { tint?: string }
    return parsed.tint ?? '#FBF7EC'
  } catch {
    return '#FBF7EC'
  }
}

export default function Products() {
  const { t, fmt } = useAdminLocale()
  const { flash } = useToast()
  const [products, setProducts] = useState<AdminProduct[]>([])
  const [variants, setVariants] = useState<AdminVariant[]>([])
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [draft, setDraft] = useState<{ name: string; headlineBn: string; badgeBn: string; category: string } | null>(null)
  const [error, setError] = useState<string | null>(null)

  function load() {
    Promise.all([adminListProducts(), adminListVariants()])
      .then(([p, v]) => {
        setProducts(p.products)
        setVariants(v.variants)
        setSelectedId((prev) => prev ?? p.products[0]?.id ?? null)
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load products'))
  }

  useEffect(load, [])

  const selected = products.find((p) => p.id === selectedId) ?? null

  useEffect(() => {
    if (selected) {
      setDraft({
        name: selected.name,
        headlineBn: selected.headline_bn,
        badgeBn: selected.badge_bn ?? '',
        category: selected.category,
      })
    }
  }, [selected])

  const selectedVariants = useMemo(
    () => variants.filter((v) => v.product_id === selectedId).sort((a, b) => a.size_grams - b.size_grams),
    [variants, selectedId],
  )

  function priceRange(productId: number): { min: number; max: number } {
    const prices = variants.filter((v) => v.product_id === productId).map((v) => Number(v.price))
    return { min: Math.min(...prices), max: Math.max(...prices) }
  }

  function totalStock(productId: number): number {
    return variants
      .filter((v) => v.product_id === productId)
      .reduce((sum, v) => sum + (v.stock_qty ?? 0), 0)
  }

  async function toggleActive(product: AdminProduct) {
    try {
      await adminUpdateProduct(product.id, { isActive: product.is_active ? 0 : 1 })
      load()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Update failed')
    }
  }

  async function saveProduct() {
    if (!selected || !draft) return
    try {
      await adminUpdateProduct(selected.id, {
        name: draft.name,
        headlineBn: draft.headlineBn,
        badgeBn: draft.badgeBn || null,
        category: draft.category,
      })
      flash(`${draft.name} ${t('saved')}`)
      load()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Update failed')
    }
  }

  async function adjustPrice(variant: AdminVariant, delta: number) {
    const next = Math.max(5, Number(variant.price) + delta)
    try {
      await adminUpdateVariant(variant.id, { price: next })
      load()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Update failed')
    }
  }

  return (
    <>
      <div className="tb">
        <div>
          <h1>{t('productsTitle')}</h1>
          <p className="desk">{t('productsSubtitle')}</p>
        </div>
      </div>

      {error && (
        <div className="alert" role="alert" style={{ background: '#FDE8E6', borderColor: '#B42318' }}>
          <div className="t">{error}</div>
        </div>
      )}

      <div className="g12" style={{ gridTemplateColumns: 'minmax(0,1.25fr) minmax(0,1fr)' }}>
        <div className="card" style={{ padding: '16px 12px' }}>
          <div className="card-h" style={{ padding: '0 6px' }}>
            <h3>{t('allProducts')}</h3>
            <div className="sp" />
            <button type="button" className="btn pri sm" onClick={() => flash(t('newProductToast'))}>
              {t('newProduct')}
            </button>
          </div>
          <div className="row hd r-prod">
            <span>{t('colProduct')}</span>
            <span>{t('colCategory')}</span>
            <span>{t('colPrice')}</span>
            <span>{t('stockLabel')}</span>
          </div>
          {products.map((p) => {
            const range = priceRange(p.id)
            return (
              <div
                key={p.id}
                className={`row r-prod sel${selectedId === p.id ? ' on' : ''}`}
                onClick={() => setSelectedId(p.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setSelectedId(p.id)}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
                  <span className="pimg" style={{ background: themeTint(p.theme_json), padding: 6, borderRadius: 12, flex: 'none' }}>
                    <img src={p.image_url} alt="" style={{ width: 44, height: 'auto' }} />
                  </span>
                  <div style={{ minWidth: 0 }}>
                    <b>{p.name}</b>
                    <small>
                      <span className={`chip ${p.is_active ? 'c-ok' : 'c-mute'}`} style={{ padding: '1px 8px', fontSize: 12 }}>
                        {p.is_active ? t('active') : t('inactive')}
                      </span>
                    </small>
                  </div>
                </div>
                <span className="hm">{p.category}</span>
                <span className="rt">
                  ৳ {fmt(range.min)} – ৳ {fmt(range.max)}
                </span>
                <span className="hm">
                  <b>{fmt(totalStock(p.id))}</b>
                </span>
              </div>
            )
          })}
        </div>

        {selected && draft && (
          <div className="card">
            <div className="card-h">
              <h3>
                {selected.name} — {t('editingSuffix')}
              </h3>
              <div className="sp" />
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10, fontSize: 14, fontWeight: 600 }}>
                <span>{selected.is_active ? t('active') : t('inactive')}</span>
                <Toggle on={Boolean(selected.is_active)} onChange={() => void toggleActive(selected)} label={t('activeToggleLabel')} />
              </span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '150px minmax(0,1fr)', gap: 18 }} className="stk-prod">
              <div className="pimg" style={{ background: themeTint(selected.theme_json), alignSelf: 'start' }}>
                <img src={selected.image_url} alt={selected.name} style={{ width: 118, height: 'auto' }} />
              </div>
              <div className="stack" style={{ gap: 12 }}>
                <div className="fld">
                  <label>
                    {t('productName')}
                    <input className="inp" type="text" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
                  </label>
                </div>
                <div className="fld">
                  <label>
                    {t('headlineLabel')}
                    <textarea className="inp" rows={2} value={draft.headlineBn} onChange={(e) => setDraft({ ...draft, headlineBn: e.target.value })} />
                  </label>
                </div>
                <div className="g2" style={{ gap: 12 }}>
                  <div className="fld">
                    <label>
                      {t('badgeLabel')}
                      <input className="inp" type="text" value={draft.badgeBn} onChange={(e) => setDraft({ ...draft, badgeBn: e.target.value })} />
                    </label>
                  </div>
                  <div className="fld">
                    <label>
                      {t('categoryLabel')}
                      <input className="inp" type="text" value={draft.category} onChange={(e) => setDraft({ ...draft, category: e.target.value })} />
                    </label>
                  </div>
                </div>
              </div>
            </div>
            <h4 style={{ font: "700 16px 'Noto Serif Bengali',serif", margin: '22px 0 6px', color: '#0B1E4A' }}>{t('packSizesTitle')}</h4>
            {selectedVariants.map((v) => {
              const status = stockStatus(v.stock_qty ?? 0, 30)
              return (
                <div className="srow stk" style={{ flexWrap: 'wrap' }} key={v.id}>
                  <div className="tx">
                    <b>
                      {fmt(v.size_grams)} {t('gram')}
                    </b>
                    <small>
                      {t('stockLabel')} {fmt(v.stock_qty ?? 0)}{' '}
                      <span className={`chip ${STATUS_CHIP[status]}`} style={{ padding: '1px 8px', fontSize: 12, marginLeft: 6 }}>
                        {t(STATUS_LABEL_KEY[status])}
                      </span>
                    </small>
                  </div>
                  <div className="step" role="group" aria-label={t('adjustStock')}>
                    <button type="button" aria-label={t('decreaseBy5')} onClick={() => void adjustPrice(v, -5)}>
                      −
                    </button>
                    <span>৳ {fmt(Number(v.price))}</span>
                    <button type="button" aria-label={t('increaseBy5')} onClick={() => void adjustPrice(v, 5)}>
                      +
                    </button>
                  </div>
                </div>
              )
            })}
            <p style={{ fontSize: 13, color: '#6B7494', marginTop: 8 }}>{t('samplePriceNote')}</p>
            <div style={{ display: 'flex', gap: 10, marginTop: 18, flexWrap: 'wrap' }}>
              <button type="button" className="btn pri" onClick={() => void saveProduct()}>
                {t('save')}
              </button>
              <a className="btn" href={`/product/${selected.slug}`} target="_blank" rel="noreferrer">
                {t('viewOnSite')}
              </a>
            </div>
          </div>
        )}
      </div>
    </>
  )
}

import { useEffect, useMemo, useState } from 'react'
import {
  adminAdjustStock,
  adminGetSettings,
  adminListInventory,
  adminListStockMovements,
  adminUpdateSettings,
  type AdminInventoryRow,
  type AdminStockMovement,
} from '@/admin/api'
import { useAdminLocale } from '@/admin/i18n/AdminLocaleContext'
import { useToast } from '@/admin/components/Toast'
import Toggle from '@/admin/components/Toggle'
import AdminIcon from '@/admin/icons'
import { barColor, barPercent, stockStatus, type StockStatus } from '@/admin/lib/status'
import { formatRelativeDay } from '@/admin/lib/date'

type Filter = 'all' | 'low' | 'out'

const STATUS_CHIP: Record<StockStatus, string> = { ok: 'c-ok', low: 'c-low', out: 'c-out' }
const STATUS_LABEL_KEY: Record<StockStatus, 'statusAdequate' | 'statusLow' | 'statusOut'> = {
  ok: 'statusAdequate',
  low: 'statusLow',
  out: 'statusOut',
}

const MOVEMENT_LABEL_KEY: Record<string, 'stockInLabel' | 'stockOutOrder' | 'manualOutLabel' | 'returnLabel' | 'correctionLabel'> = {
  stock_in: 'stockInLabel',
  order: 'stockOutOrder',
  manual_out: 'manualOutLabel',
  return: 'returnLabel',
  correction: 'correctionLabel',
}

export default function Inventory() {
  const { t, fmt, locale } = useAdminLocale()
  const { flash } = useToast()
  const [rows, setRows] = useState<AdminInventoryRow[]>([])
  const [filter, setFilter] = useState<Filter>('all')
  const [defaultMin, setDefaultMin] = useState(30)
  const [smsAlerts, setSmsAlerts] = useState(true)
  const [movements, setMovements] = useState<AdminStockMovement[]>([])
  const [error, setError] = useState<string | null>(null)

  function load() {
    adminListInventory()
      .then((res) => setRows(res.variants))
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load inventory'))
  }

  useEffect(() => {
    load()
    adminGetSettings()
      .then((res) => {
        setDefaultMin(Number(res.settings.default_min_stock ?? 30))
        setSmsAlerts(res.settings.notify_low_stock_sms !== '0')
      })
      .catch(() => {})
  }, [])

  useEffect(() => {
    const variantIds = rows.map((r) => r.id)
    if (variantIds.length === 0) return
    Promise.all(variantIds.map((id) => adminListStockMovements(id)))
      .then((results) => {
        const all = results.flatMap((r) => r.movements)
        all.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
        setMovements(all.slice(0, 6))
      })
      .catch(() => {})
  }, [rows])

  const statuses = useMemo(
    () => new Map(rows.map((r) => [r.id, stockStatus(r.stock_qty ?? 0, r.min_stock)])),
    [rows],
  )

  const lowItems = rows.filter((r) => statuses.get(r.id) === 'low' || statuses.get(r.id) === 'out')
  const lowCount = rows.filter((r) => statuses.get(r.id) === 'low').length
  const outCount = rows.filter((r) => statuses.get(r.id) === 'out').length
  const totalPacks = rows.reduce((sum, r) => sum + (r.stock_qty ?? 0), 0)
  const stockValue = rows.reduce((sum, r) => sum + (r.stock_qty ?? 0) * Number(r.price), 0)

  const visible = rows.filter((r) => {
    if (filter === 'all') return true
    return statuses.get(r.id) === filter
  })

  async function adjust(row: AdminInventoryRow, delta: number) {
    try {
      const res = await adminAdjustStock(row.id, delta, delta > 0 ? 'stock_in' : 'manual_out')
      setRows((prev) => prev.map((r) => (r.id === row.id ? { ...r, stock_qty: res.stockQty } : r)))
      flash(`${row.product_name} ${fmt(row.size_grams)} ${t('gram')} ${delta > 0 ? '+' : ''}${fmt(delta)} ${t('addedStock')}`)
    } catch (err) {
      flash(err instanceof Error ? err.message : 'Failed to adjust stock')
    }
  }

  async function restockAllLow() {
    for (const row of lowItems) {
      await adjust(row, 50)
    }
    flash(t('allLowStockPlus50'))
  }

  async function saveDefaultMin(next: number) {
    setDefaultMin(next)
    await adminUpdateSettings({ default_min_stock: String(next) }).catch(() => {})
  }

  async function toggleSms(next: boolean) {
    setSmsAlerts(next)
    await adminUpdateSettings({ notify_low_stock_sms: next ? '1' : '0' }).catch(() => {})
  }

  return (
    <>
      <div className="tb">
        <div>
          <h1>{t('inventoryTitle')}</h1>
          <p className="desk">{t('inventorySearchSubtitle')}</p>
        </div>
      </div>

      {error && (
        <div className="alert" role="alert" style={{ background: '#FDE8E6', borderColor: '#B42318' }}>
          <div className="t">{error}</div>
        </div>
      )}

      <div className="stack">
        {lowItems.length > 0 && (
          <div className="alert" role="alert">
            <AdminIcon name="alertTriangle" size={26} strokeWidth={2} />
            <div className="t">
              <b>
                {fmt(lowItems.length)} {t('itemsBelowMin')}
              </b>
              <small>
                {lowItems
                  .map((r) => `${r.product_name.replace('Mughal ', '')} ${fmt(r.size_grams)}g (${fmt(r.stock_qty ?? 0)})`)
                  .join(' · ')}
              </small>
            </div>
            <button type="button" className="btn pri sm" onClick={() => void restockAllLow()}>
              {t('restockAllPlus50')}
            </button>
          </div>
        )}

        <div className="grid4">
          <div className="card kpi">
            <span className="ic" style={{ background: '#E3EEFB', color: '#1B4F9C' }}>
              <AdminIcon name="products" size={22} strokeWidth={1.9} />
            </span>
            <div>
              <small>{t('kpiTotalStockPacks')}</small>
              <b>{fmt(totalPacks)}</b>
              <em style={{ color: '#6B7494' }}>
                {fmt(rows.length)} {t('variantsCount')}
              </em>
            </div>
          </div>
          <div className="card kpi">
            <span className="ic" style={{ background: '#FBF1D4', color: '#8A6200' }}>
              <AdminIcon name="alertTriangle" size={22} strokeWidth={1.9} />
            </span>
            <div>
              <small>{t('kpiLowStock')}</small>
              <b>{fmt(lowCount)}</b>
              <em style={{ color: '#8A6200' }}>{t('belowMinimum')}</em>
            </div>
          </div>
          <div className="card kpi">
            <span className="ic" style={{ background: '#FDE8E6', color: '#B42318' }}>
              <AdminIcon name="alertTriangle" size={22} strokeWidth={1.9} />
            </span>
            <div>
              <small>{t('kpiOutOfStock')}</small>
              <b>{fmt(outCount)}</b>
              <em style={{ color: '#B42318' }}>{t('restockNow')}</em>
            </div>
          </div>
          <div className="card kpi">
            <span className="ic" style={{ background: '#E3F3EA', color: '#0A4D3A' }}>
              <AdminIcon name="cash" size={22} strokeWidth={1.9} />
            </span>
            <div>
              <small>{t('kpiStockValue')}</small>
              <b>৳ {fmt(stockValue)}</b>
              <em style={{ color: '#6B7494' }}>{t('atSalePrice')}</em>
            </div>
          </div>
        </div>

        <div className="g21">
          <div className="card" style={{ padding: '16px 12px' }}>
            <div className="card-h" style={{ padding: '0 6px' }}>
              <h3>{t('stockListTitle')}</h3>
              <div className="sp" />
              <div className="tabs">
                {(['all', 'low', 'out'] as Filter[]).map((f) => (
                  <button
                    key={f}
                    type="button"
                    className={`pill${filter === f ? ' on' : ''}`}
                    onClick={() => setFilter(f)}
                  >
                    {f === 'all' ? t('filterAll') : f === 'low' ? t('filterLow') : t('filterOut')}
                  </button>
                ))}
              </div>
            </div>
            <div className="row hd r-inv">
              <span>{t('colVariant')}</span>
              <span>{t('stockLabel')}</span>
              <span>{t('colLevel')}</span>
              <span>{t('colMin')}</span>
              <span>{t('colStatus')}</span>
              <span>{t('adjustStock')}</span>
            </div>
            {visible.map((row) => {
              const status = statuses.get(row.id) ?? 'ok'
              const pct = barPercent(row.stock_qty ?? 0, row.min_stock)
              return (
                <div className="row r-inv" key={row.id}>
                  <div>
                    <b>{row.product_name}</b>
                    <small>
                      {fmt(row.size_grams)} {t('gram')} · {row.sku}
                    </small>
                  </div>
                  <b className="rt" style={{ fontSize: 18 }}>
                    {fmt(row.stock_qty ?? 0)}
                  </b>
                  <div className="hm">
                    <div className="bar">
                      <i style={{ width: `${pct}%`, background: barColor(status) }} />
                    </div>
                  </div>
                  <span className="hm">{fmt(row.min_stock)}</span>
                  <span className={`chip ${STATUS_CHIP[status]}`} style={{ justifySelf: 'start' }}>
                    {t(STATUS_LABEL_KEY[status])}
                  </span>
                  <div className="fw" style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                    <button type="button" className="btn sm" aria-label={t('decreaseBy10')} style={{ padding: '0 10px' }} onClick={() => void adjust(row, -10)}>
                      −১০
                    </button>
                    <button type="button" className="btn sm" aria-label={t('increaseBy10')} style={{ padding: '0 10px' }} onClick={() => void adjust(row, 10)}>
                      +১০
                    </button>
                    <button type="button" className="btn gold sm" onClick={() => void adjust(row, 50)}>
                      +৫০
                    </button>
                  </div>
                </div>
              )
            })}
          </div>

          <div className="stack">
            <div className="card">
              <div className="card-h">
                <h3>{t('stockAlertSettings')}</h3>
              </div>
              <div className="srow">
                <div className="tx">
                  <b>{t('defaultMinStock')}</b>
                  <small>{t('belowThisTriggersAlert')}</small>
                </div>
                <div className="step">
                  <button type="button" aria-label={t('decrease')} onClick={() => void saveDefaultMin(Math.max(5, defaultMin - 5))}>
                    −
                  </button>
                  <span>{fmt(defaultMin)}</span>
                  <button type="button" aria-label={t('increase')} onClick={() => void saveDefaultMin(defaultMin + 5)}>
                    +
                  </button>
                </div>
              </div>
              <div className="srow">
                <div className="tx">
                  <b>{t('dashboardAlertsLabel')}</b>
                  <small>{t('redBadgeBanner')}</small>
                </div>
                <Toggle on={true} onChange={() => {}} label={t('dashboardAlertsLabel')} />
              </div>
              <div className="srow">
                <div className="tx">
                  <b>{t('smsAlertsLabel')}</b>
                  <small>{t('ownerNumberMsg')}</small>
                </div>
                <Toggle on={smsAlerts} onChange={(v) => void toggleSms(v)} label={t('smsAlertsLabel')} />
              </div>
            </div>
            <div className="card">
              <div className="card-h">
                <h3>{t('recentStockMovements')}</h3>
              </div>
              {movements.length === 0 ? (
                <p style={{ color: '#6B7494', fontSize: 14 }}>{t('noMovementsYet')}</p>
              ) : (
                <div className="timeline">
                  {movements.map((m) => (
                    <div key={m.id}>
                      <i />
                      <span>
                        {t(MOVEMENT_LABEL_KEY[m.reason] ?? 'correctionLabel')} {m.change_qty > 0 ? '+' : ''}
                        {fmt(m.change_qty)}
                        {m.note ? ` — ${m.note}` : ''}
                        <small>{formatRelativeDay(m.created_at, locale, t('today'), t('yesterday'))}</small>
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

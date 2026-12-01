import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { adminAdjustStock, adminGetStats, type AdminStats } from '@/admin/api'
import { useAdminLocale } from '@/admin/i18n/AdminLocaleContext'
import { useToast } from '@/admin/components/Toast'
import AdminIcon from '@/admin/icons'
import AreaChart from '@/admin/components/charts/AreaChart'
import DonutChart from '@/admin/components/charts/DonutChart'
import { barColor, barPercent, orderStatusChipClass, stockStatus } from '@/admin/lib/status'
import { formatLongDate, formatRelativeDay } from '@/admin/lib/date'

const PRODUCT_COLORS: Record<string, string> = {
  'Mughal Gold': '#D9A520',
  'Mughal Diamond': '#1E6FA8',
  'Mughal Silver': '#8892AE',
}

const ORDER_STATUS_KEY: Record<string, 'statusPending' | 'statusConfirmed' | 'statusShipped' | 'statusDelivered' | 'statusCancelled' | 'statusReturned'> = {
  pending: 'statusPending',
  confirmed: 'statusConfirmed',
  shipped: 'statusShipped',
  delivered: 'statusDelivered',
  cancelled: 'statusCancelled',
  returned: 'statusReturned',
}

export default function Dashboard() {
  const { locale, t, fmt } = useAdminLocale()
  const { flash } = useToast()
  const [stats, setStats] = useState<AdminStats | null>(null)
  const [error, setError] = useState<string | null>(null)

  function load() {
    adminGetStats()
      .then(setStats)
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load stats'))
  }

  useEffect(load, [])

  async function restock(variantId: number, name: string, sizeGrams: number) {
    try {
      await adminAdjustStock(variantId, 50, 'stock_in')
      flash(`${name} ${fmt(sizeGrams)} ${t('gram')} +৫০ ${t('addedStock')}`)
      load()
    } catch (err) {
      flash(err instanceof Error ? err.message : 'Failed to restock')
    }
  }

  if (error) {
    return (
      <div className="alert" role="alert" style={{ background: '#FDE8E6', borderColor: '#B42318' }}>
        <div className="t">{error}</div>
      </div>
    )
  }

  if (!stats) {
    return <p style={{ color: '#6B7494' }}>{t('loading')}</p>
  }

  const salesTotal = stats.trend.reduce((sum, p) => sum + p.value, 0)
  const trendValues = stats.trend.map((p) => p.value)
  const trendLabels = stats.trend.map((p) => {
    const d = new Date(`${p.date}T00:00:00`)
    return d.toLocaleDateString(locale === 'bn' ? 'bn-BD' : 'en-US', { day: 'numeric', month: 'short' })
  })

  const shareTotal = stats.productShare.reduce((sum, p) => sum + p.revenue, 0) || 1
  const donutSlices = stats.productShare.map((p) => ({ value: p.revenue, color: PRODUCT_COLORS[p.productName] ?? '#8892AE' }))

  return (
    <>
      <div className="tb">
        <div>
          <h1>{t('navDashboard')}</h1>
          <p className="desk">
            {t('today')} {formatLongDate(new Date(), locale)} — {t('dashboardOverviewDate')}
          </p>
        </div>
      </div>

      <div className="stack">
        {stats.lowStockItems.length > 0 && (
          <div className="alert" role="alert">
            <AdminIcon name="alertTriangle" size={26} strokeWidth={2} />
            <div className="t">
              <b>
                {t('lowStockAlertTitle')}: {fmt(stats.lowStockCount)} {t('lowStockAlertNeed')}
              </b>
              <small>
                {stats.lowStockItems
                  .map((it) => `${it.productName.replace('Mughal ', '')} ${fmt(it.sizeGrams)}g (${fmt(it.stockQty)})`)
                  .join(' · ')}
              </small>
            </div>
            <Link to="/admin/inventory" className="btn pri sm">
              {t('restock')}
            </Link>
          </div>
        )}

        <div className="grid4">
          <div className="card kpi">
            <span className="ic" style={{ background: '#E3EEFB', color: '#1B4F9C' }}>
              <AdminIcon name="orders" size={22} strokeWidth={1.9} />
            </span>
            <div>
              <small>{t('kpiTodayOrders')}</small>
              <b>{fmt(stats.today.orders)}</b>
              {stats.today.ordersChangePct !== null && (
                <em style={{ color: stats.today.ordersChangePct >= 0 ? '#0A4D3A' : '#B42318' }}>
                  {stats.today.ordersChangePct >= 0 ? '▲' : '▼'} {t('moreThanYesterday')} {fmt(Math.abs(stats.today.ordersChangePct))}%
                </em>
              )}
            </div>
          </div>
          <div className="card kpi">
            <span className="ic" style={{ background: '#E3F3EA', color: '#0A4D3A' }}>
              <AdminIcon name="cash" size={22} strokeWidth={1.9} />
            </span>
            <div>
              <small>{t('kpiTodaySales')}</small>
              <b>৳ {fmt(stats.today.sales)}</b>
              {stats.today.salesChangePct !== null && (
                <em style={{ color: stats.today.salesChangePct >= 0 ? '#0A4D3A' : '#B42318' }}>
                  {stats.today.salesChangePct >= 0 ? '▲' : '▼'} {fmt(Math.abs(stats.today.salesChangePct))}%
                </em>
              )}
            </div>
          </div>
          <div className="card kpi">
            <span className="ic" style={{ background: '#FBF1D4', color: '#8A6200' }}>
              <AdminIcon name="clock" size={22} strokeWidth={1.9} />
            </span>
            <div>
              <small>{t('kpiPendingOrders')}</small>
              <b>{fmt(stats.pendingOrders)}</b>
              <em style={{ color: '#8A6200' }}>{t('pendingWaiting')}</em>
            </div>
          </div>
          <div className="card kpi">
            <span className="ic" style={{ background: '#FDE8E6', color: '#B42318' }}>
              <AdminIcon name="alertTriangle" size={22} strokeWidth={1.9} />
            </span>
            <div>
              <small>{t('kpiLowStockItems')}</small>
              <b>{fmt(stats.lowStockCount)}</b>
              <em style={{ color: '#B42318' }}>{t('needsRestock')}</em>
            </div>
          </div>
        </div>

        <div className="g21">
          <div className="card">
            <div className="card-h">
              <h3>{t('salesLast7Days')}</h3>
              <div className="sp" />
              <small>
                {t('salesTotal')} ৳ {fmt(salesTotal)}
              </small>
            </div>
            <AreaChart
              values={trendValues}
              labels={trendLabels}
              formatValue={(n) => (n === 0 ? fmt(0) : `৳ ${fmt(n / 1000)}K`)}
              ariaLabel={t('salesLast7Days')}
            />
          </div>

          <div className="card">
            <div className="card-h">
              <h3>{t('kpiLowStockItems')}</h3>
              <div className="sp" />
              <Link to="/admin/inventory" className="btn sm">
                {t('viewAll')}
              </Link>
            </div>
            {stats.lowStockItems.length === 0 ? (
              <p style={{ color: '#6B7494', fontSize: 14 }}>{t('noData')}</p>
            ) : (
              stats.lowStockItems.map((it) => {
                const status = stockStatus(it.stockQty, it.minStock)
                const pct = barPercent(it.stockQty, it.minStock)
                return (
                  <div className="row r-low" style={{ padding: '12px 0', gridTemplateColumns: 'minmax(0,1fr) auto' }} key={it.variantId}>
                    <div>
                      <b>{it.productName}</b> <small style={{ display: 'inline' }}>· {fmt(it.sizeGrams)} {t('gram')}</small>
                      <div className="bar" style={{ marginTop: 8 }}>
                        <i style={{ width: `${pct}%`, background: barColor(status) }} />
                      </div>
                      <small style={{ marginTop: 4 }}>
                        {t('stockLabel')} {fmt(it.stockQty)} · {t('minLabel')} {fmt(it.minStock)}
                      </small>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <span className={`chip ${status === 'out' ? 'c-out' : 'c-low'}`}>
                        {status === 'out' ? t('statusOut') : t('statusLow')}
                      </span>
                      <div style={{ marginTop: 8 }}>
                        <button type="button" className="btn sm" onClick={() => void restock(it.variantId, it.productName, it.sizeGrams)}>
                          +৫০
                        </button>
                      </div>
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </div>

        <div className="g21">
          <div className="card">
            <div className="card-h">
              <h3>{t('recentOrders')}</h3>
              <div className="sp" />
              <Link to="/admin/orders" className="btn sm">
                {t('viewAll')}
              </Link>
            </div>
            <div className="row hd r-ordc">
              <span>{t('colOrder')}</span>
              <span>{t('colCustomer')}</span>
              <span>{t('colTotal')}</span>
              <span>{t('colStatus')}</span>
            </div>
            {stats.recentOrders.length === 0 ? (
              <p style={{ color: '#6B7494', fontSize: 14, padding: '14px 4px' }}>{t('noData')}</p>
            ) : (
              stats.recentOrders.map((o) => (
                <div className="row r-ordc" key={o.order_no}>
                  <div>
                    <b>{o.order_no}</b>
                    <small>{formatRelativeDay(o.created_at, locale, t('today'), t('yesterday'))}</small>
                  </div>
                  <div className="hm">
                    <b>{o.customer_name}</b>
                    <small>{o.district}</small>
                  </div>
                  <b className="rt">৳ {fmt(Number(o.total))}</b>
                  <span className={`chip ${orderStatusChipClass(o.status)} rt`}>{t(ORDER_STATUS_KEY[o.status] ?? 'statusPending')}</span>
                </div>
              ))
            )}
          </div>

          <div className="stack">
            <div className="card">
              <div className="card-h">
                <h3>{t('salesByProduct')}</h3>
              </div>
              {shareTotal <= 1 && stats.productShare.every((p) => p.revenue === 0) ? (
                <p style={{ color: '#6B7494', fontSize: 14 }}>{t('noData')}</p>
              ) : (
                <div style={{ display: 'flex', gap: 18, alignItems: 'center' }}>
                  <DonutChart slices={donutSlices} ariaLabel={t('salesByProduct')} />
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {stats.productShare.map((p) => (
                      <div key={p.productName} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 14 }}>
                        <i style={{ width: 12, height: 12, borderRadius: 4, background: PRODUCT_COLORS[p.productName] ?? '#8892AE', display: 'block' }} />
                        <span style={{ flex: 1 }}>{p.productName}</span>
                        <b>{fmt(Math.round((p.revenue / shareTotal) * 100))}%</b>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <div className="card">
              <div className="card-h">
                <h3>{t('courierStatus')}</h3>
                <div className="sp" />
                <Link to="/admin/courier" className="btn sm">
                  {t('details')}
                </Link>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10, textAlign: 'center' }}>
                <div style={{ background: '#FBF7EC', borderRadius: 14, padding: '12px 6px' }}>
                  <b style={{ font: "800 22px 'Noto Serif Bengali',serif", color: '#0B1E4A', display: 'block' }}>{fmt(stats.courier.inTransit)}</b>
                  <small style={{ color: '#6B7494' }}>{t('inTransit')}</small>
                </div>
                <div style={{ background: '#FBF7EC', borderRadius: 14, padding: '12px 6px' }}>
                  <b style={{ font: "800 22px 'Noto Serif Bengali',serif", color: '#0B1E4A', display: 'block' }}>{fmt(stats.courier.delivered)}</b>
                  <small style={{ color: '#6B7494' }}>{t('delivered')}</small>
                </div>
                <div style={{ background: '#FBF7EC', borderRadius: 14, padding: '12px 6px' }}>
                  <b style={{ font: "800 22px 'Noto Serif Bengali',serif", color: '#0B1E4A', display: 'block' }}>{fmt(stats.courier.returned)}</b>
                  <small style={{ color: '#6B7494' }}>{t('returned')}</small>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

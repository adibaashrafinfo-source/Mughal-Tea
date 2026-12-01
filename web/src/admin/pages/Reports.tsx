import { useEffect, useState } from 'react'
import { adminGetReport, exportReportCsvUrl, type AdminReport, type ReportPeriod } from '@/admin/api'
import { useAdminLocale } from '@/admin/i18n/AdminLocaleContext'
import { useToast } from '@/admin/components/Toast'
import AdminIcon from '@/admin/icons'
import BarChart from '@/admin/components/charts/BarChart'
import { formatLongDate } from '@/admin/lib/date'

const PERIOD_LABEL_KEY: Record<ReportPeriod, 'period7d' | 'period30d' | 'periodYear'> = {
  '7d': 'period7d',
  '30d': 'period30d',
  year: 'periodYear',
}

const PRODUCT_COLORS: Record<string, string> = {
  'Mughal Gold': '#D9A520',
  'Mughal Diamond': '#1E6FA8',
  'Mughal Silver': '#8892AE',
}

const ZONE_COLORS = ['#0B1E4A', '#D9A520', '#0A4D3A', '#8892AE']

function paymentLabel(method: string): string {
  if (method === 'bkash') return 'bKash'
  if (method === 'nagad') return 'নগদ'
  if (method === 'card') return 'Card'
  return 'COD'
}

export default function Reports() {
  const { locale, t, fmt } = useAdminLocale()
  const { flash } = useToast()
  const [period, setPeriod] = useState<ReportPeriod>('7d')
  const [report, setReport] = useState<AdminReport | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    adminGetReport(period)
      .then(setReport)
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load report'))
  }, [period])

  const periods: ReportPeriod[] = ['7d', '30d', 'year']
  const topMax = Math.max(...(report?.topProducts.map((p) => p.revenue) ?? [1]), 1)

  return (
    <>
      <div className="tb">
        <div>
          <h1>{t('reportsTitle')}</h1>
          <p className="desk">{t('reportsSubtitle')}</p>
        </div>
      </div>

      {error && (
        <div className="alert" role="alert" style={{ background: '#FDE8E6', borderColor: '#B42318' }}>
          <div className="t">{error}</div>
        </div>
      )}

      {!report ? (
        <p style={{ color: '#6B7494' }}>{t('loading')}</p>
      ) : (
        <div className="stack">
          <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
            <div className="tabs">
              {periods.map((p) => (
                <button key={p} type="button" className={`pill${period === p ? ' on' : ''}`} onClick={() => setPeriod(p)}>
                  {t(PERIOD_LABEL_KEY[p])}
                </button>
              ))}
            </div>
            <div style={{ flex: 1 }} />
            <a href={exportReportCsvUrl(period)} className="btn sm" onClick={() => flash(t('csvGeneratedToast'))}>
              <AdminIcon name="download" size={16} strokeWidth={2} />
              {t('exportCsv')}
            </a>
            <button type="button" className="btn pri sm" onClick={() => flash(t('pdfGeneratingToast'))}>
              <AdminIcon name="download" size={16} strokeWidth={2} />
              {t('exportPdf')}
            </button>
          </div>

          <div className="grid4">
            <div className="card kpi">
              <span className="ic" style={{ background: '#E3F3EA', color: '#0A4D3A' }}>
                <AdminIcon name="cash" size={22} strokeWidth={1.9} />
              </span>
              <div>
                <small>{t('kpiRevenue')}</small>
                <b>৳ {fmt(report.kpis.revenue)}</b>
                {report.kpis.revenueChangePct !== null && (
                  <em style={{ color: report.kpis.revenueChangePct >= 0 ? '#0A4D3A' : '#B42318' }}>
                    {report.kpis.revenueChangePct >= 0 ? '▲' : '▼'} {t('vsPreviousPeriod')} {fmt(Math.abs(report.kpis.revenueChangePct))}%
                  </em>
                )}
              </div>
            </div>
            <div className="card kpi">
              <span className="ic" style={{ background: '#E3EEFB', color: '#1B4F9C' }}>
                <AdminIcon name="orders" size={22} strokeWidth={1.9} />
              </span>
              <div>
                <small>{t('kpiOrders')}</small>
                <b>{fmt(report.kpis.orders)}</b>
                <em style={{ color: '#6B7494' }}>
                  {fmt(report.kpis.deliveredOrders)} {t('deliveredSuffix')}
                </em>
              </div>
            </div>
            <div className="card kpi">
              <span className="ic" style={{ background: '#FBF1D4', color: '#8A6200' }}>
                <AdminIcon name="trendUp" size={22} strokeWidth={1.9} />
              </span>
              <div>
                <small>{t('kpiAov')}</small>
                <b>৳ {fmt(report.kpis.aov)}</b>
                <em style={{ color: '#6B7494' }}>{t('perOrder')}</em>
              </div>
            </div>
            <div className="card kpi">
              <span className="ic" style={{ background: '#E3F3EA', color: '#0A4D3A' }}>
                <AdminIcon name="courier" size={22} strokeWidth={1.9} />
              </span>
              <div>
                <small>{t('kpiDeliverySuccess')}</small>
                <b>{report.kpis.deliverySuccessPct !== null ? `${fmt(report.kpis.deliverySuccessPct)}%` : '—'}</b>
                <em style={{ color: '#0A4D3A' }}>{t('keepReturnsLow')}</em>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-h">
              <h3>
                {t('salesReportTitle')} — {t(PERIOD_LABEL_KEY[period])}
              </h3>
            </div>
            <BarChart
              values={report.bars.map((b) => b.value)}
              labels={report.bars.map((b) => b.label)}
              formatValue={(n) => (n === 0 ? fmt(0) : `৳ ${fmt(Math.round(n / 1000))}K`)}
              ariaLabel={t('salesReportTitle')}
            />
          </div>

          <div className="g2">
            <div className="card">
              <div className="card-h">
                <h3>{t('topSellingProducts')}</h3>
              </div>
              {report.topProducts.every((p) => p.revenue === 0) ? (
                <p style={{ color: '#6B7494', fontSize: 14 }}>{t('noData')}</p>
              ) : (
                report.topProducts.map((p) => (
                  <div style={{ marginBottom: 16 }} key={p.productName}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, marginBottom: 6 }}>
                      <b>{p.productName}</b>
                      <span>
                        ৳ {fmt(p.revenue)} · {fmt(p.packs)} {t('packsSuffix')}
                      </span>
                    </div>
                    <div className="bar" style={{ height: 10 }}>
                      <i style={{ width: `${Math.round((p.revenue / topMax) * 100)}%`, background: PRODUCT_COLORS[p.productName] ?? '#8892AE' }} />
                    </div>
                  </div>
                ))
              )}
            </div>
            <div className="card">
              <div className="card-h">
                <h3>{t('zoneAndPayment')}</h3>
              </div>
              {report.zoneBreakdown.length === 0 ? (
                <p style={{ color: '#6B7494', fontSize: 14 }}>{t('noData')}</p>
              ) : (
                report.zoneBreakdown.map((z, i) => (
                  <div style={{ marginBottom: 14 }} key={z.label}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, marginBottom: 6 }}>
                      <span>{z.label}</span>
                      <b>{fmt(z.pct)}%</b>
                    </div>
                    <div className="bar">
                      <i style={{ width: `${z.pct}%`, background: ZONE_COLORS[i % ZONE_COLORS.length] }} />
                    </div>
                  </div>
                ))
              )}
              {report.paymentBreakdown.length > 0 && (
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 18 }}>
                  {report.paymentBreakdown.map((p) => (
                    <span className="chip c-mute" key={p.method}>
                      {paymentLabel(p.method)} {fmt(p.pct)}%
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="card" style={{ padding: '16px 12px' }}>
            <div className="card-h" style={{ padding: '0 6px' }}>
              <h3>{t('dailySummaryTitle')}</h3>
            </div>
            <div className="row hd r-rep">
              <span>{t('colDate')}</span>
              <span>{t('colOrder')}</span>
              <span>{t('colTotal')}</span>
              <span>{t('colDeliveryCount')}</span>
            </div>
            {report.dailySummary.length === 0 ? (
              <p style={{ color: '#6B7494', padding: '14px 4px' }}>{t('noData')}</p>
            ) : (
              report.dailySummary.map((row) => (
                <div className="row r-rep" key={row.date}>
                  <b>{formatLongDate(new Date(`${row.date}T00:00:00`), locale)}</b>
                  <span className="hm">{fmt(row.orders)}</span>
                  <b className="rt">৳ {fmt(row.sales)}</b>
                  <span className="hm">{fmt(row.delivered)}</span>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </>
  )
}

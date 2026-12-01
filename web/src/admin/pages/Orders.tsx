import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  adminGetOrderStatusCounts,
  adminListOrders,
  adminUpdateOrder,
  exportOrdersUrl,
  type AdminOrderRow,
} from '@/admin/api'
import { useAdminLocale } from '@/admin/i18n/AdminLocaleContext'
import { useToast } from '@/admin/components/Toast'
import { orderStatusChipClass } from '@/admin/lib/status'
import { formatRelativeDay } from '@/admin/lib/date'

type Filter = 'all' | 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled'

const FILTER_LABEL_KEY: Record<Filter, 'filterAll' | 'filterPending' | 'filterConfirmed' | 'filterShipped' | 'filterDelivered' | 'filterCancelled'> = {
  all: 'filterAll',
  pending: 'filterPending',
  confirmed: 'filterConfirmed',
  shipped: 'filterShipped',
  delivered: 'filterDelivered',
  cancelled: 'filterCancelled',
}

const STATUS_LABEL_KEY: Record<string, 'statusPending' | 'statusConfirmed' | 'statusShipped' | 'statusDelivered' | 'statusCancelled' | 'statusReturned'> = {
  pending: 'statusPending',
  confirmed: 'statusConfirmed',
  shipped: 'statusShipped',
  delivered: 'statusDelivered',
  cancelled: 'statusCancelled',
  returned: 'statusReturned',
}

function paymentChipClass(method: string): string {
  if (method === 'bkash' || method === 'nagad') return 'c-out'
  if (method === 'card') return 'c-info'
  return 'c-mute'
}

export default function Orders() {
  const { locale, t, fmt } = useAdminLocale()
  const { flash } = useToast()
  const [searchParams] = useSearchParams()
  const [orders, setOrders] = useState<AdminOrderRow[]>([])
  const [filter, setFilter] = useState<Filter>('all')
  const [counts, setCounts] = useState<Record<string, number>>({})
  const [total, setTotal] = useState(0)
  const [search] = useState(searchParams.get('q') ?? '')
  const [busyId, setBusyId] = useState<number | null>(null)

  function load() {
    const params: Record<string, string> = {}
    if (filter !== 'all') params.status = filter
    if (search) params.search = search
    adminListOrders(params).then((res) => {
      setOrders(res.orders)
      setTotal(res.total)
    })
    adminGetOrderStatusCounts().then((res) => setCounts(res.counts))
  }

  useEffect(load, [filter, search])

  async function confirmOrder(order: AdminOrderRow) {
    setBusyId(order.id)
    try {
      await adminUpdateOrder(order.id, { status: 'confirmed' })
      flash(`${order.order_no} ${t('orderConfirmedToast')}`)
      load()
    } catch (err) {
      flash(err instanceof Error ? err.message : 'Failed to update order')
    } finally {
      setBusyId(null)
    }
  }

  async function sendToCourier(order: AdminOrderRow) {
    setBusyId(order.id)
    try {
      const tracking = `SF-8${470_0000 + Math.floor(Math.random() * 99999)}`
      await adminUpdateOrder(order.id, { status: 'shipped', courierRef: tracking })
      flash(`${order.order_no} ${t('orderSentToCourierToast')}`)
      load()
    } catch (err) {
      flash(err instanceof Error ? err.message : 'Failed to update order')
    } finally {
      setBusyId(null)
    }
  }

  const filters: Filter[] = ['all', 'pending', 'confirmed', 'shipped', 'delivered', 'cancelled']

  return (
    <>
      <div className="tb">
        <div>
          <h1>{t('ordersTitle')}</h1>
          <p className="desk">{t('ordersSubtitle')}</p>
        </div>
        <div className="sp" />
        <a href={exportOrdersUrl(filter !== 'all' ? { status: filter } : {})} className="btn sm">
          {t('exportCsv')}
        </a>
      </div>

      <div className="stack">
        <div className="tabs" role="tablist">
          {filters.map((f) => (
            <button key={f} type="button" className={`pill${filter === f ? ' on' : ''}`} onClick={() => setFilter(f)}>
              {t(FILTER_LABEL_KEY[f])} <span style={{ opacity: 0.7 }}>{fmt(f === 'all' ? total : counts[f] ?? 0)}</span>
            </button>
          ))}
        </div>

        <div className="card" style={{ padding: '14px 12px' }}>
          <div className="row hd r-ord">
            <span>{t('colOrder')}</span>
            <span>{t('colCustomer')}</span>
            <span>{t('colItems')}</span>
            <span>{t('colTotal')}</span>
            <span>{t('colPayment')}</span>
            <span>{t('colStatus')}</span>
            <span>{t('colAction')}</span>
          </div>

          {orders.length === 0 ? (
            <p style={{ color: '#6B7494', padding: '14px 4px' }}>{t('noOrdersFound')}</p>
          ) : (
            orders.map((o) => (
              <div className="row r-ord" key={o.id}>
                <div>
                  <b>{o.order_no}</b>
                  <small>{formatRelativeDay(o.created_at, locale, t('today'), t('yesterday'))}</small>
                </div>
                <div className="hm">
                  <b>{o.customer_name}</b>
                  <small>
                    {o.district} · {o.phone}
                  </small>
                </div>
                <div className="hm fw" style={{ fontSize: 14 }}>
                  {o.items_summary}
                </div>
                <b className="rt">৳ {fmt(Number(o.total))}</b>
                <span className={`hm chip ${paymentChipClass(o.payment_method)}`} style={{ justifySelf: 'start' }}>
                  {o.payment_method.toUpperCase()}
                </span>
                <span className={`chip ${orderStatusChipClass(o.status)}`} style={{ justifySelf: 'start' }}>
                  {t(STATUS_LABEL_KEY[o.status] ?? 'statusPending')}
                </span>
                <div className="fw" style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                  {o.status === 'pending' && (
                    <button type="button" className="btn pri sm" disabled={busyId === o.id} onClick={() => void confirmOrder(o)}>
                      {t('confirmOrder')}
                    </button>
                  )}
                  {o.status === 'confirmed' && (
                    <button type="button" className="btn gold sm" disabled={busyId === o.id} onClick={() => void sendToCourier(o)}>
                      {t('sendToCourier')}
                    </button>
                  )}
                  {(o.status === 'shipped' || o.status === 'delivered') && o.courier_ref && (
                    <span style={{ fontSize: 13 }}>
                      <b>Steadfast</b>
                      <small>{o.courier_ref}</small>
                    </span>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </>
  )
}

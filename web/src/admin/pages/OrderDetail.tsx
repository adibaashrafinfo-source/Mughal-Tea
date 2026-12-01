import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { adminGetOrder, adminUpdateOrder, type AdminOrderDetail, type AdminOrderItem, type AdminOrderStatusLog } from '@/admin/api'
import { useAdminLocale } from '@/admin/i18n/AdminLocaleContext'
import { useToast } from '@/admin/components/Toast'
import { formatRelativeDay } from '@/admin/lib/date'

const STATUSES = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled', 'returned'] as const
const PAYMENT_STATUSES = ['unpaid', 'pending_verification', 'paid', 'failed'] as const

const STATUS_LABEL_KEY: Record<string, 'statusPending' | 'statusConfirmed' | 'statusShipped' | 'statusDelivered' | 'statusCancelled' | 'statusReturned'> = {
  pending: 'statusPending',
  confirmed: 'statusConfirmed',
  shipped: 'statusShipped',
  delivered: 'statusDelivered',
  cancelled: 'statusCancelled',
  returned: 'statusReturned',
}

const PAYMENT_STATUS_LABEL_KEY: Record<string, 'paymentUnpaid' | 'paymentPendingVerification' | 'paymentPaid' | 'paymentFailed'> = {
  unpaid: 'paymentUnpaid',
  pending_verification: 'paymentPendingVerification',
  paid: 'paymentPaid',
  failed: 'paymentFailed',
}

export default function OrderDetail() {
  const { id } = useParams<{ id: string }>()
  const { locale, t, fmt } = useAdminLocale()
  const { flash } = useToast()
  const [order, setOrder] = useState<AdminOrderDetail | null>(null)
  const [items, setItems] = useState<AdminOrderItem[]>([])
  const [statusLog, setStatusLog] = useState<AdminOrderStatusLog[]>([])
  const [courierRef, setCourierRef] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const load = () => {
    if (!id) return
    adminGetOrder(Number(id))
      .then((res) => {
        setOrder(res.order)
        setItems(res.items)
        setStatusLog(res.statusLog)
        setCourierRef(res.order.courier_ref ?? '')
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load order'))
  }

  useEffect(load, [id])

  async function updateStatus(status: string) {
    if (!order) return
    setSaving(true)
    try {
      await adminUpdateOrder(order.id, { status })
      flash(`${order.order_no}: ${t(STATUS_LABEL_KEY[status] ?? 'statusPending')}`)
      load()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Update failed')
    } finally {
      setSaving(false)
    }
  }

  async function updatePaymentStatus(paymentStatus: string) {
    if (!order) return
    setSaving(true)
    try {
      await adminUpdateOrder(order.id, { paymentStatus })
      load()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Update failed')
    } finally {
      setSaving(false)
    }
  }

  async function saveCourierRef() {
    if (!order) return
    setSaving(true)
    try {
      await adminUpdateOrder(order.id, { courierRef })
      flash(t('saved'))
      load()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Update failed')
    } finally {
      setSaving(false)
    }
  }

  if (!order) {
    return (
      <>
        <Link to="/admin/orders" className="btn sm">
          &larr; {t('backToOrders')}
        </Link>
        {error && (
          <div className="alert" role="alert" style={{ background: '#FDE8E6', borderColor: '#B42318', marginTop: 16 }}>
            <div className="t">{error}</div>
          </div>
        )}
      </>
    )
  }

  return (
    <>
      <div className="tb no-print">
        <div>
          <Link to="/admin/orders" style={{ color: '#6B7494', fontSize: 14 }}>
            &larr; {t('backToOrders')}
          </Link>
          <h1 style={{ marginTop: 4 }}>{order.order_no}</h1>
        </div>
        <div className="sp" />
        <button type="button" className="btn" onClick={() => window.print()}>
          {t('printInvoice')}
        </button>
      </div>

      {error && (
        <div className="alert no-print" role="alert" style={{ background: '#FDE8E6', borderColor: '#B42318' }}>
          <div className="t">{error}</div>
        </div>
      )}

      <div id="invoice" className="g21">
        <div className="card">
          <h3 style={{ marginBottom: 12 }}>
            {t('invoiceTitle')} {order.order_no}
          </h3>
          <p style={{ margin: '4px 0' }}>
            <strong>{order.customer_name}</strong> · {order.phone}
          </p>
          <p style={{ margin: '4px 0', color: '#6B7494' }}>
            {order.thana}, {order.district}
          </p>
          <p style={{ margin: '4px 0', color: '#6B7494' }}>{order.address}</p>
          {order.note && (
            <p style={{ margin: '4px 0', color: '#6B7494' }}>
              {t('note')}: {order.note}
            </p>
          )}

          <div className="row hd" style={{ gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr', marginTop: 16 }}>
            <span>{t('colItem')}</span>
            <span>{t('colSize')}</span>
            <span>{t('colQty')}</span>
            <span>{t('colUnit')}</span>
            <span>{t('colTotal')}</span>
          </div>
          {items.map((item) => (
            <div className="row" style={{ gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr' }} key={item.id}>
              <span>{item.product_name}</span>
              <span>
                {fmt(item.size_grams)} {t('gram')}
              </span>
              <span>{fmt(item.qty)}</span>
              <span>৳ {fmt(Number(item.unit_price))}</span>
              <span>৳ {fmt(Number(item.line_total))}</span>
            </div>
          ))}

          <div style={{ marginTop: 16, textAlign: 'right' }}>
            <p style={{ margin: '4px 0' }}>
              {t('subtotalLabel')}: ৳ {fmt(Number(order.subtotal))}
            </p>
            <p style={{ margin: '4px 0' }}>
              {t('deliveryLabel')}: ৳ {fmt(Number(order.delivery_fee))}
            </p>
            <p style={{ margin: '4px 0', fontWeight: 800, fontSize: 18, color: '#0B1E4A' }}>
              {t('totalLabel')}: ৳ {fmt(Number(order.total))}
            </p>
          </div>

          <p style={{ marginTop: 16, color: '#6B7494' }}>
            {t('paymentLabel')}: {order.payment_method.toUpperCase()} ({t(PAYMENT_STATUS_LABEL_KEY[order.payment_status] ?? 'paymentUnpaid')})
            {order.payment_trx_id && ` · ${t('trxIdLabel')}: ${order.payment_trx_id}`}
          </p>
        </div>

        <div className="no-print stack">
          <div className="card">
            <div className="card-h">
              <h3>{t('statusHeading')}</h3>
            </div>
            <div className="tabs">
              {STATUSES.map((s) => (
                <button
                  key={s}
                  type="button"
                  className={`pill${order.status === s ? ' on' : ''}`}
                  disabled={saving}
                  onClick={() => void updateStatus(s)}
                >
                  {t(STATUS_LABEL_KEY[s])}
                </button>
              ))}
            </div>
          </div>

          <div className="card">
            <div className="card-h">
              <h3>{t('paymentStatusHeading')}</h3>
            </div>
            <div className="tabs">
              {PAYMENT_STATUSES.map((s) => (
                <button
                  key={s}
                  type="button"
                  className={`pill${order.payment_status === s ? ' on' : ''}`}
                  disabled={saving}
                  onClick={() => void updatePaymentStatus(s)}
                >
                  {t(PAYMENT_STATUS_LABEL_KEY[s])}
                </button>
              ))}
            </div>
          </div>

          <div className="card">
            <div className="card-h">
              <h3>{t('courierRefHeading')}</h3>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <input className="inp" type="text" value={courierRef} onChange={(e) => setCourierRef(e.target.value)} />
              <button type="button" className="btn gold" disabled={saving} onClick={() => void saveCourierRef()}>
                {t('save')}
              </button>
            </div>
          </div>

          <div className="card">
            <div className="card-h">
              <h3>{t('historyHeading')}</h3>
            </div>
            <div className="timeline">
              {statusLog.map((log) => (
                <div key={log.id}>
                  <i />
                  <span>
                    <b>{t(STATUS_LABEL_KEY[log.status] ?? 'statusPending')}</b>
                    {log.note && ` — ${log.note}`}
                    <small>{formatRelativeDay(log.created_at, locale, t('today'), t('yesterday'))}</small>
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

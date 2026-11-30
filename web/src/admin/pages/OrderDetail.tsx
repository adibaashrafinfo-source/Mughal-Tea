import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { adminGetOrder, adminUpdateOrder, type AdminOrderDetail, type AdminOrderItem, type AdminOrderStatusLog } from '@/admin/api'

const STATUSES = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled', 'returned']
const PAYMENT_STATUSES = ['unpaid', 'pending_verification', 'paid', 'failed']

export default function OrderDetail() {
  const { id } = useParams<{ id: string }>()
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

  const updateStatus = async (status: string) => {
    if (!order) return
    setSaving(true)
    try {
      await adminUpdateOrder(order.id, { status })
      load()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Update failed')
    } finally {
      setSaving(false)
    }
  }

  const updatePaymentStatus = async (paymentStatus: string) => {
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

  const saveCourierRef = async () => {
    if (!order) return
    setSaving(true)
    try {
      await adminUpdateOrder(order.id, { courierRef })
      load()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Update failed')
    } finally {
      setSaving(false)
    }
  }

  if (!order) {
    return (
      <div>
        <Link to="/admin/orders">&larr; Back to orders</Link>
        {error && <p style={{ color: '#B3261E' }}>{error}</p>}
      </div>
    )
  }

  return (
    <div>
      <div className="no-print" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div>
          <Link to="/admin/orders" style={{ color: '#5B6784', fontSize: 14 }}>
            &larr; Back to orders
          </Link>
          <h1 style={{ fontSize: 24, color: '#0B1E4A', margin: '4px 0 0' }}>{order.order_no}</h1>
        </div>
        <button type="button" onClick={() => window.print()} style={{ border: '1.5px solid #D9D2BE', background: '#fff', borderRadius: 10, padding: '10px 18px', fontWeight: 600, cursor: 'pointer' }}>
          Print invoice
        </button>
      </div>

      {error && (
        <p className="no-print" style={{ color: '#B3261E' }}>
          {error}
        </p>
      )}

      <div id="invoice" style={{ display: 'flex', flexWrap: 'wrap', gap: 20 }}>
        <div style={{ flex: '2 1 420px', background: '#fff', border: '1px solid #EDE5CC', borderRadius: 16, padding: 24 }}>
          <h2 style={{ fontSize: 18, color: '#0B1E4A', margin: '0 0 12px' }}>Mughal Tea — Invoice {order.order_no}</h2>
          <p style={{ margin: '4px 0' }}>
            <strong>{order.customer_name}</strong> · {order.phone}
          </p>
          <p style={{ margin: '4px 0', color: '#5B6784' }}>
            {order.thana}, {order.district}
          </p>
          <p style={{ margin: '4px 0', color: '#5B6784' }}>{order.address}</p>
          {order.note && <p style={{ margin: '4px 0', color: '#5B6784' }}>Note: {order.note}</p>}

          <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: 16, fontSize: 14 }}>
            <thead>
              <tr style={{ textAlign: 'left', borderBottom: '2px solid #EDE5CC' }}>
                <th style={{ padding: '8px 0' }}>Item</th>
                <th style={{ padding: '8px 0' }}>Size</th>
                <th style={{ padding: '8px 0' }}>Qty</th>
                <th style={{ padding: '8px 0' }}>Unit</th>
                <th style={{ padding: '8px 0' }}>Total</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id} style={{ borderBottom: '1px solid #EDE5CC' }}>
                  <td style={{ padding: '8px 0' }}>{item.product_name}</td>
                  <td style={{ padding: '8px 0' }}>{item.size_grams}g</td>
                  <td style={{ padding: '8px 0' }}>{item.qty}</td>
                  <td style={{ padding: '8px 0' }}>৳ {item.unit_price}</td>
                  <td style={{ padding: '8px 0' }}>৳ {item.line_total}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div style={{ marginTop: 16, textAlign: 'right' }}>
            <p style={{ margin: '4px 0' }}>Subtotal: ৳ {order.subtotal}</p>
            <p style={{ margin: '4px 0' }}>Delivery: ৳ {order.delivery_fee}</p>
            <p style={{ margin: '4px 0', fontWeight: 800, fontSize: 18 }}>Total: ৳ {order.total}</p>
          </div>

          <p style={{ marginTop: 16, color: '#5B6784' }}>
            Payment: {order.payment_method} ({order.payment_status})
            {order.payment_trx_id && ` · TrxID: ${order.payment_trx_id}`}
          </p>
        </div>

        <div className="no-print" style={{ flex: '1 1 280px', display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ background: '#fff', border: '1px solid #EDE5CC', borderRadius: 16, padding: 20 }}>
            <h3 style={{ fontSize: 15, color: '#0B1E4A', margin: '0 0 10px' }}>Status</h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {STATUSES.map((s) => (
                <button
                  key={s}
                  type="button"
                  disabled={saving}
                  onClick={() => updateStatus(s)}
                  style={{
                    padding: '8px 12px',
                    borderRadius: 10,
                    fontSize: 13,
                    fontWeight: 700,
                    cursor: saving ? 'default' : 'pointer',
                    background: order.status === s ? '#0B1E4A' : '#FBF7EC',
                    color: order.status === s ? '#F2CF63' : '#0B1E4A',
                    border: '1px solid #EDE5CC',
                  }}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div style={{ background: '#fff', border: '1px solid #EDE5CC', borderRadius: 16, padding: 20 }}>
            <h3 style={{ fontSize: 15, color: '#0B1E4A', margin: '0 0 10px' }}>Payment status</h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {PAYMENT_STATUSES.map((s) => (
                <button
                  key={s}
                  type="button"
                  disabled={saving}
                  onClick={() => updatePaymentStatus(s)}
                  style={{
                    padding: '8px 12px',
                    borderRadius: 10,
                    fontSize: 13,
                    fontWeight: 700,
                    cursor: saving ? 'default' : 'pointer',
                    background: order.payment_status === s ? '#0B1E4A' : '#FBF7EC',
                    color: order.payment_status === s ? '#F2CF63' : '#0B1E4A',
                    border: '1px solid #EDE5CC',
                  }}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div style={{ background: '#fff', border: '1px solid #EDE5CC', borderRadius: 16, padding: 20 }}>
            <h3 style={{ fontSize: 15, color: '#0B1E4A', margin: '0 0 10px' }}>Courier reference</h3>
            <div style={{ display: 'flex', gap: 8 }}>
              <input
                type="text"
                value={courierRef}
                onChange={(e) => setCourierRef(e.target.value)}
                style={{ flex: 1, minHeight: 40, padding: '0 10px', border: '1.5px solid #D9D2BE', borderRadius: 8 }}
              />
              <button type="button" onClick={saveCourierRef} disabled={saving} style={{ border: 0, background: '#D9A520', color: '#0B1E4A', fontWeight: 700, borderRadius: 8, padding: '0 14px', cursor: 'pointer' }}>
                Save
              </button>
            </div>
          </div>

          <div style={{ background: '#fff', border: '1px solid #EDE5CC', borderRadius: 16, padding: 20 }}>
            <h3 style={{ fontSize: 15, color: '#0B1E4A', margin: '0 0 10px' }}>History</h3>
            <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 6 }}>
              {statusLog.map((log) => (
                <li key={log.id} style={{ fontSize: 13, color: '#5B6784' }}>
                  <strong style={{ color: '#0B1E4A' }}>{log.status}</strong> — {new Date(log.created_at).toLocaleString()}
                  {log.note && ` (${log.note})`}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}

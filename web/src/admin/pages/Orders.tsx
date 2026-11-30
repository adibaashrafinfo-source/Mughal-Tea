import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { adminListOrders, exportOrdersUrl, type AdminOrderRow } from '@/admin/api'

const STATUSES = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled', 'returned']

export default function Orders() {
  const [orders, setOrders] = useState<AdminOrderRow[]>([])
  const [status, setStatus] = useState('')
  const [search, setSearch] = useState('')
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false)

  const load = () => {
    setLoading(true)
    const params: Record<string, string> = {}
    if (status) params.status = status
    if (search) params.search = search
    adminListOrders(params)
      .then((res) => {
        setOrders(res.orders)
        setTotal(res.total)
      })
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status])

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <h1 style={{ fontSize: 24, color: '#0B1E4A', margin: 0 }}>Orders ({total})</h1>
        <a
          href={exportOrdersUrl(status ? { status } : {})}
          style={{ background: '#0B1E4A', color: '#F2CF63', fontWeight: 600, fontSize: 14, padding: '10px 18px', borderRadius: 10, textDecoration: 'none' }}
        >
          Export CSV
        </a>
      </div>

      <div style={{ display: 'flex', gap: 12, marginBottom: 16, flexWrap: 'wrap' }}>
        <select value={status} onChange={(e) => setStatus(e.target.value)} style={filterStyle}>
          <option value="">All statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <input
          type="text"
          placeholder="Search phone / order no / name"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && load()}
          style={{ ...filterStyle, flex: '1 1 240px' }}
        />
        <button type="button" onClick={load} style={{ ...filterStyle, cursor: 'pointer', fontWeight: 600 }}>
          Search
        </button>
      </div>

      <div style={{ background: '#fff', border: '1px solid #EDE5CC', borderRadius: 16, overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
          <thead>
            <tr style={{ background: '#FBF7EC', textAlign: 'left' }}>
              <th style={th}>Order No</th>
              <th style={th}>Customer</th>
              <th style={th}>Phone</th>
              <th style={th}>Total</th>
              <th style={th}>Payment</th>
              <th style={th}>Status</th>
              <th style={th}>Date</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={7} style={{ ...td, textAlign: 'center' }}>
                  Loading…
                </td>
              </tr>
            ) : orders.length === 0 ? (
              <tr>
                <td colSpan={7} style={{ ...td, textAlign: 'center' }}>
                  No orders found.
                </td>
              </tr>
            ) : (
              orders.map((o) => (
                <tr key={o.id} style={{ borderTop: '1px solid #EDE5CC' }}>
                  <td style={td}>
                    <Link to={`/admin/orders/${o.id}`} style={{ color: '#0B1E4A', fontWeight: 700, textDecoration: 'none' }}>
                      {o.order_no}
                    </Link>
                  </td>
                  <td style={td}>{o.customer_name}</td>
                  <td style={td}>{o.phone}</td>
                  <td style={td}>৳ {o.total}</td>
                  <td style={td}>
                    {o.payment_method} · {o.payment_status}
                  </td>
                  <td style={td}>
                    <span style={statusBadge(o.status)}>{o.status}</span>
                  </td>
                  <td style={td}>{new Date(o.created_at).toLocaleString()}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

const filterStyle = { minHeight: 44, padding: '0 14px', border: '1.5px solid #D9D2BE', borderRadius: 10, font: '500 14px inherit', background: '#fff' }
const th = { padding: '12px 16px', fontWeight: 700, color: '#0B1E4A' }
const td = { padding: '12px 16px', color: '#1B2436' }

function statusBadge(status: string) {
  const colors: Record<string, string> = {
    pending: '#8A6200',
    confirmed: '#0E6B4A',
    shipped: '#1E6FA8',
    delivered: '#0A4D3A',
    cancelled: '#B3261E',
    returned: '#5B6784',
  }
  return {
    display: 'inline-block',
    padding: '4px 10px',
    borderRadius: 999,
    fontSize: 12,
    fontWeight: 700,
    color: '#fff',
    background: colors[status] ?? '#5B6784',
  }
}

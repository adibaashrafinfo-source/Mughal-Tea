import { useEffect, useState } from 'react'
import { adminGetStats, type AdminStats } from '@/admin/api'

export default function Dashboard() {
  const [stats, setStats] = useState<AdminStats | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    adminGetStats()
      .then(setStats)
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load stats'))
  }, [])

  const cards = stats
    ? [
        { label: "Today's orders", value: stats.todayOrders },
        { label: 'Orders (7 days)', value: stats.weekOrders },
        { label: 'Pending orders', value: stats.pendingOrders },
        { label: 'Revenue (7 days)', value: `৳ ${stats.weekRevenue.toLocaleString('en-US')}` },
      ]
    : []

  return (
    <div>
      <h1 style={{ fontSize: 24, color: '#0B1E4A', margin: '0 0 20px' }}>Dashboard</h1>
      {error && <p style={{ color: '#B3261E' }}>{error}</p>}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16 }}>
        {cards.map((card) => (
          <div key={card.label} style={{ flex: '1 1 200px', background: '#fff', border: '1px solid #EDE5CC', borderRadius: 16, padding: 20 }}>
            <div style={{ fontSize: 13, color: '#5B6784', fontWeight: 600 }}>{card.label}</div>
            <div style={{ fontSize: 28, fontWeight: 800, color: '#0B1E4A', marginTop: 8 }}>{card.value}</div>
          </div>
        ))}
      </div>
    </div>
  )
}

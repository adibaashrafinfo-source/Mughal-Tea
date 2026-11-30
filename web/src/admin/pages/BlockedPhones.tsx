import { useEffect, useState, type FormEvent } from 'react'
import { adminBlockPhone, adminListBlockedPhones, adminUnblockPhone, type AdminBlockedPhone } from '@/admin/api'

export default function BlockedPhones() {
  const [phones, setPhones] = useState<AdminBlockedPhone[]>([])
  const [phone, setPhone] = useState('')
  const [reason, setReason] = useState('')
  const [error, setError] = useState<string | null>(null)

  const load = () => {
    adminListBlockedPhones()
      .then((res) => setPhones(res.phones))
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load'))
  }

  useEffect(load, [])

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault()
    try {
      await adminBlockPhone(phone, reason || undefined)
      setPhone('')
      setReason('')
      load()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add')
    }
  }

  const handleRemove = async (p: string) => {
    try {
      await adminUnblockPhone(p)
      load()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to remove')
    }
  }

  return (
    <div>
      <h1 style={{ fontSize: 24, color: '#0B1E4A', margin: '0 0 20px' }}>Blocked phones</h1>
      {error && <p style={{ color: '#B3261E' }}>{error}</p>}

      <form onSubmit={handleAdd} style={{ display: 'flex', gap: 10, marginBottom: 20, flexWrap: 'wrap' }}>
        <input
          type="text"
          placeholder="01XXXXXXXXX"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          required
          style={{ minHeight: 44, padding: '0 14px', border: '1.5px solid #D9D2BE', borderRadius: 10 }}
        />
        <input
          type="text"
          placeholder="Reason (optional)"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          style={{ minHeight: 44, padding: '0 14px', border: '1.5px solid #D9D2BE', borderRadius: 10, flex: '1 1 200px' }}
        />
        <button type="submit" style={{ border: 0, background: '#0B1E4A', color: '#F2CF63', fontWeight: 700, borderRadius: 10, padding: '0 20px', cursor: 'pointer' }}>
          Block
        </button>
      </form>

      <div style={{ background: '#fff', border: '1px solid #EDE5CC', borderRadius: 16, overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
          <thead>
            <tr style={{ background: '#FBF7EC', textAlign: 'left' }}>
              <th style={{ padding: '12px 16px' }}>Phone</th>
              <th style={{ padding: '12px 16px' }}>Reason</th>
              <th style={{ padding: '12px 16px' }}>Blocked at</th>
              <th style={{ padding: '12px 16px' }} />
            </tr>
          </thead>
          <tbody>
            {phones.length === 0 ? (
              <tr>
                <td colSpan={4} style={{ padding: '12px 16px', textAlign: 'center' }}>
                  No blocked numbers.
                </td>
              </tr>
            ) : (
              phones.map((p) => (
                <tr key={p.phone} style={{ borderTop: '1px solid #EDE5CC' }}>
                  <td style={{ padding: '12px 16px' }}>{p.phone}</td>
                  <td style={{ padding: '12px 16px' }}>{p.reason ?? '—'}</td>
                  <td style={{ padding: '12px 16px' }}>{new Date(p.created_at).toLocaleString()}</td>
                  <td style={{ padding: '12px 16px' }}>
                    <button type="button" onClick={() => handleRemove(p.phone)} style={{ border: 0, background: 'transparent', color: '#B3261E', fontWeight: 600, cursor: 'pointer' }}>
                      Remove
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

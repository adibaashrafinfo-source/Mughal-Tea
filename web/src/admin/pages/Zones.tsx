import { useEffect, useState } from 'react'
import { adminGetSettings, adminListZones, adminUpdateSettings, adminUpdateZone, type AdminZone } from '@/admin/api'

const SETTINGS_FIELDS: Array<{ key: string; label: string }> = [
  { key: 'free_delivery_threshold', label: 'Free delivery threshold (৳)' },
  { key: 'hotline', label: 'Hotline' },
  { key: 'whatsapp_number', label: 'WhatsApp number' },
  { key: 'bkash_number', label: 'bKash merchant number' },
  { key: 'nagad_number', label: 'Nagad merchant number' },
  { key: 'order_prefix', label: 'Order number prefix' },
]

export default function Zones() {
  const [zones, setZones] = useState<AdminZone[]>([])
  const [settings, setSettings] = useState<Record<string, string>>({})
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const load = () => {
    Promise.all([adminListZones(), adminGetSettings()])
      .then(([z, s]) => {
        setZones(z.zones)
        setSettings(s.settings)
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load'))
  }

  useEffect(load, [])

  const saveZoneFee = async (zone: AdminZone, fee: number) => {
    try {
      await adminUpdateZone(zone.id, { fee })
      load()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Update failed')
    }
  }

  const saveSetting = async (key: string, value: string) => {
    try {
      await adminUpdateSettings({ [key]: value })
      setSaved(true)
      window.setTimeout(() => setSaved(false), 1500)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Update failed')
    }
  }

  return (
    <div>
      <h1 style={{ fontSize: 24, color: '#0B1E4A', margin: '0 0 20px' }}>Zones &amp; Settings</h1>
      {error && <p style={{ color: '#B3261E' }}>{error}</p>}

      <div style={{ background: '#fff', border: '1px solid #EDE5CC', borderRadius: 16, padding: 20, marginBottom: 20 }}>
        <h2 style={{ fontSize: 16, color: '#0B1E4A', margin: '0 0 12px' }}>Delivery zones</h2>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
          <thead>
            <tr style={{ textAlign: 'left', color: '#5B6784' }}>
              <th style={{ padding: '6px 10px' }}>Zone</th>
              <th style={{ padding: '6px 10px' }}>Fee (৳)</th>
            </tr>
          </thead>
          <tbody>
            {zones.map((zone) => (
              <tr key={zone.id} style={{ borderTop: '1px solid #EDE5CC' }}>
                <td style={{ padding: '8px 10px' }}>{zone.label_bn}</td>
                <td style={{ padding: '8px 10px' }}>
                  <input
                    type="number"
                    step="1"
                    defaultValue={zone.fee}
                    onBlur={(e) => saveZoneFee(zone, Number(e.target.value))}
                    style={{ width: 100, minHeight: 36, padding: '0 10px', border: '1.5px solid #D9D2BE', borderRadius: 8 }}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div style={{ background: '#fff', border: '1px solid #EDE5CC', borderRadius: 16, padding: 20 }}>
        <h2 style={{ fontSize: 16, color: '#0B1E4A', margin: '0 0 12px' }}>Settings {saved && <span style={{ color: '#0E6B4A', fontSize: 13 }}>Saved</span>}</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {SETTINGS_FIELDS.map((field) => (
            <label key={field.key} style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 14, fontWeight: 600, color: '#0B1E4A' }}>
              {field.label}
              <input
                type="text"
                defaultValue={settings[field.key] ?? ''}
                onBlur={(e) => saveSetting(field.key, e.target.value)}
                style={{ minHeight: 40, padding: '0 12px', border: '1.5px solid #D9D2BE', borderRadius: 8, font: '500 14px inherit' }}
              />
            </label>
          ))}
        </div>
      </div>
    </div>
  )
}

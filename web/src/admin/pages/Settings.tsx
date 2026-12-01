import { useEffect, useState, type FormEvent } from 'react'
import {
  adminBlockPhone,
  adminGetSettings,
  adminListBlockedPhones,
  adminListUsers,
  adminListZones,
  adminUnblockPhone,
  adminUpdateSettings,
  adminUpdateZone,
  type AdminBlockedPhone,
  type AdminUserRow,
  type AdminZone,
} from '@/admin/api'
import { useAdminLocale } from '@/admin/i18n/AdminLocaleContext'
import { useToast } from '@/admin/components/Toast'
import Toggle from '@/admin/components/Toggle'

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('')
}

export default function Settings() {
  const { t, fmt } = useAdminLocale()
  const { flash } = useToast()
  const [settings, setSettings] = useState<Record<string, string>>({})
  const [zones, setZones] = useState<AdminZone[]>([])
  const [users, setUsers] = useState<AdminUserRow[]>([])
  const [blockedPhones, setBlockedPhones] = useState<AdminBlockedPhone[]>([])
  const [newBlockedPhone, setNewBlockedPhone] = useState('')
  const [newBlockedReason, setNewBlockedReason] = useState('')
  const [saving, setSaving] = useState(false)

  function load() {
    adminGetSettings().then((res) => setSettings(res.settings))
    adminListZones().then((res) => setZones(res.zones))
    adminListUsers().then((res) => setUsers(res.users))
    adminListBlockedPhones().then((res) => setBlockedPhones(res.phones))
  }

  useEffect(load, [])

  function set(key: string, value: string) {
    setSettings((prev) => ({ ...prev, [key]: value }))
  }

  const flag = (key: string, fallback = true) => (settings[key] === undefined ? fallback : settings[key] === '1')

  async function adjustFreeThreshold(delta: number) {
    const next = Math.max(500, Number(settings.free_delivery_threshold ?? 1500) + delta)
    set('free_delivery_threshold', String(next))
    await adminUpdateSettings({ free_delivery_threshold: String(next) }).catch(() => {})
  }

  async function adjustZoneFee(zone: AdminZone, delta: number) {
    const next = Math.max(0, Number(zone.fee) + delta)
    setZones((prev) => prev.map((z) => (z.id === zone.id ? { ...z, fee: String(next) } : z)))
    await adminUpdateZone(zone.id, { fee: next }).catch(() => {})
  }

  async function toggleFlag(key: string, fallback = true) {
    const next = !flag(key, fallback)
    set(key, next ? '1' : '0')
    await adminUpdateSettings({ [key]: next ? '1' : '0' }).catch(() => {})
  }

  async function addBlockedPhone(e: FormEvent) {
    e.preventDefault()
    try {
      await adminBlockPhone(newBlockedPhone, newBlockedReason || undefined)
      setNewBlockedPhone('')
      setNewBlockedReason('')
      load()
    } catch (err) {
      flash(err instanceof Error ? err.message : 'Failed to block phone')
    }
  }

  async function removeBlockedPhone(phone: string) {
    try {
      await adminUnblockPhone(phone)
      load()
    } catch (err) {
      flash(err instanceof Error ? err.message : 'Failed to unblock phone')
    }
  }

  async function saveAll() {
    setSaving(true)
    try {
      await adminUpdateSettings({
        brand_name: settings.brand_name ?? 'Mughal Tea',
        hotline: settings.hotline ?? '',
        whatsapp_number: settings.whatsapp_number ?? '',
        store_address: settings.store_address ?? '',
        bkash_number: settings.bkash_number ?? '',
        nagad_number: settings.nagad_number ?? '',
        cod_enabled: flag('cod_enabled') ? '1' : '0',
        bkash_enabled: flag('bkash_enabled') ? '1' : '0',
        nagad_enabled: flag('nagad_enabled') ? '1' : '0',
        card_enabled: flag('card_enabled', false) ? '1' : '0',
        notify_new_order: flag('notify_new_order') ? '1' : '0',
        notify_low_stock_sms: flag('notify_low_stock_sms') ? '1' : '0',
        notify_daily_summary: flag('notify_daily_summary', false) ? '1' : '0',
      })
      flash(t('settingsSavedToast'))
    } catch {
      flash('Failed to save settings')
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <div className="tb">
        <div>
          <h1>{t('settingsTitle')}</h1>
          <p className="desk">{t('settingsSubtitle')}</p>
        </div>
      </div>

      <div className="g2" style={{ alignItems: 'start' }}>
        <div className="stack">
          <div className="card">
            <div className="card-h">
              <h3>{t('storeInfoTitle')}</h3>
            </div>
            <div className="stack" style={{ gap: 12 }}>
              <div className="fld">
                <label>
                  {t('brandNameLabel')}
                  <input className="inp" type="text" value={settings.brand_name ?? ''} onChange={(e) => set('brand_name', e.target.value)} />
                </label>
              </div>
              <div className="g2" style={{ gap: 12 }}>
                <div className="fld">
                  <label>
                    {t('hotline')}
                    <input className="inp" type="text" value={settings.hotline ?? ''} onChange={(e) => set('hotline', e.target.value)} />
                  </label>
                </div>
                <div className="fld">
                  <label>
                    {t('whatsappLabel')}
                    <input className="inp" type="text" value={settings.whatsapp_number ?? ''} onChange={(e) => set('whatsapp_number', e.target.value)} />
                  </label>
                </div>
              </div>
              <div className="fld">
                <label>
                  {t('addressLabel')}
                  <textarea className="inp" rows={2} value={settings.store_address ?? ''} onChange={(e) => set('store_address', e.target.value)} />
                </label>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-h">
              <h3>{t('deliveryFeesTitle')}</h3>
            </div>
            {zones.map((z) => (
              <div className="srow" key={z.id}>
                <div className="tx">
                  <b>{z.label_bn}</b>
                </div>
                <div className="step">
                  <button type="button" aria-label={t('decrease')} onClick={() => void adjustZoneFee(z, -10)}>
                    −
                  </button>
                  <span>৳ {fmt(Number(z.fee))}</span>
                  <button type="button" aria-label={t('increase')} onClick={() => void adjustZoneFee(z, 10)}>
                    +
                  </button>
                </div>
              </div>
            ))}
            <div className="srow">
              <div className="tx">
                <b>{t('freeDeliveryThreshold')}</b>
                <small>{t('freeDeliveryThresholdSmall')}</small>
              </div>
              <div className="step">
                <button type="button" aria-label={t('decrease')} onClick={() => void adjustFreeThreshold(-100)}>
                  −
                </button>
                <span>৳ {fmt(Number(settings.free_delivery_threshold ?? 1500))}</span>
                <button type="button" aria-label={t('increase')} onClick={() => void adjustFreeThreshold(100)}>
                  +
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="stack">
          <div className="card">
            <div className="card-h">
              <h3>{t('paymentMethodsTitle')}</h3>
            </div>
            <div className="srow">
              <div className="tx">
                <b>{t('codLabel')}</b>
                <small>{t('codSmall')}</small>
              </div>
              <Toggle on={flag('cod_enabled')} onChange={() => void toggleFlag('cod_enabled')} label={t('codLabel')} />
            </div>
            <div className="srow">
              <div className="tx">
                <b>{t('bkashManualLabel')}</b>
                <small>{t('merchantNumberSmall')}</small>
              </div>
              <Toggle on={flag('bkash_enabled')} onChange={() => void toggleFlag('bkash_enabled')} label={t('bkashManualLabel')} />
            </div>
            {flag('bkash_enabled') && (
              <div className="fld" style={{ marginBottom: 14 }}>
                <label>
                  {t('bkashMerchantNumberLabel')}
                  <input className="inp" type="text" value={settings.bkash_number ?? ''} onChange={(e) => set('bkash_number', e.target.value)} />
                </label>
              </div>
            )}
            <div className="srow">
              <div className="tx">
                <b>{t('nagadManualLabel')}</b>
                <small>{t('merchantNumberSmall')}</small>
              </div>
              <Toggle on={flag('nagad_enabled')} onChange={() => void toggleFlag('nagad_enabled')} label={t('nagadManualLabel')} />
            </div>
            {flag('nagad_enabled') && (
              <div className="fld" style={{ marginBottom: 14 }}>
                <label>
                  {t('nagadMerchantNumberLabel')}
                  <input className="inp" type="text" value={settings.nagad_number ?? ''} onChange={(e) => set('nagad_number', e.target.value)} />
                </label>
              </div>
            )}
            <div className="srow">
              <div className="tx">
                <b>{t('cardPaymentLabel')}</b>
                <small>{t('cardPaymentSmall')}</small>
              </div>
              <Toggle on={flag('card_enabled', false)} onChange={() => void toggleFlag('card_enabled', false)} label={t('cardPaymentLabel')} />
            </div>
          </div>

          <div className="card">
            <div className="card-h">
              <h3>{t('notificationsTitle')}</h3>
            </div>
            <div className="srow">
              <div className="tx">
                <b>{t('newOrderNotifLabel')}</b>
                <small>{t('newOrderNotifSmall')}</small>
              </div>
              <Toggle on={flag('notify_new_order')} onChange={() => void toggleFlag('notify_new_order')} label={t('newOrderNotifLabel')} />
            </div>
            <div className="srow">
              <div className="tx">
                <b>{t('lowStockAlertTitle')}</b>
                <small>{t('lowStockNotifSmall')}</small>
              </div>
              <Toggle on={flag('notify_low_stock_sms')} onChange={() => void toggleFlag('notify_low_stock_sms')} label={t('lowStockAlertTitle')} />
            </div>
            <div className="srow">
              <div className="tx">
                <b>{t('dailySummaryNotifLabel')}</b>
                <small>{t('dailySummaryNotifSmall')}</small>
              </div>
              <Toggle on={flag('notify_daily_summary', false)} onChange={() => void toggleFlag('notify_daily_summary', false)} label={t('dailySummaryNotifLabel')} />
            </div>
          </div>

          <div className="card">
            <div className="card-h">
              <h3>{t('usersAndRolesTitle')}</h3>
              <div className="sp" />
              <button type="button" className="btn sm" onClick={() => flash(t('inviteSentToast'))}>
                {t('inviteButton')}
              </button>
            </div>
            {users.map((u) => (
              <div className="srow" key={u.id}>
                <span
                  className="av"
                  style={{
                    width: 38,
                    height: 38,
                    lineHeight: '38px',
                    fontSize: 14,
                    ...(u.role === 'staff' ? { background: '#E3EEFB', color: '#1B4F9C' } : {}),
                  }}
                >
                  {initials(u.name)}
                </span>
                <div className="tx">
                  <b>{u.name}</b>
                  <small>{u.email}</small>
                </div>
                <span className={`chip ${u.role === 'owner' ? 'c-gold' : 'c-info'}`}>{u.role === 'owner' ? t('roleOwner') : t('roleStaff')}</span>
              </div>
            ))}
          </div>

          <div className="card">
            <div className="card-h">
              <h3>{t('blockedPhonesTitle')}</h3>
            </div>
            <small style={{ color: '#6B7494', display: 'block', marginBottom: 12 }}>{t('blockedPhonesSubtitle')}</small>
            <form onSubmit={(e) => void addBlockedPhone(e)} style={{ display: 'flex', gap: 8, marginBottom: 14, flexWrap: 'wrap' }}>
              <input
                className="inp"
                type="text"
                placeholder="01XXXXXXXXX"
                value={newBlockedPhone}
                onChange={(e) => setNewBlockedPhone(e.target.value)}
                required
                style={{ flex: '1 1 160px' }}
              />
              <input
                className="inp"
                type="text"
                placeholder={t('reasonOptional')}
                value={newBlockedReason}
                onChange={(e) => setNewBlockedReason(e.target.value)}
                style={{ flex: '2 1 200px' }}
              />
              <button type="submit" className="btn pri sm">
                {t('blockButton')}
              </button>
            </form>
            {blockedPhones.length === 0 ? (
              <p style={{ color: '#6B7494', fontSize: 14 }}>{t('noBlockedPhones')}</p>
            ) : (
              blockedPhones.map((p) => (
                <div className="srow" key={p.phone}>
                  <div className="tx">
                    <b>{p.phone}</b>
                    <small>{p.reason ?? t('noReasonGiven')}</small>
                  </div>
                  <button type="button" className="btn danger sm" onClick={() => void removeBlockedPhone(p.phone)}>
                    {t('unblockButton')}
                  </button>
                </div>
              ))
            )}
          </div>

          <button type="button" className="btn pri" style={{ alignSelf: 'flex-start' }} disabled={saving} onClick={() => void saveAll()}>
            {t('saveSettingsButton')}
          </button>
        </div>
      </div>
    </>
  )
}

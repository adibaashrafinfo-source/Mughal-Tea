import { useEffect, useState } from 'react'
import {
  adminGetCourierConfig,
  adminListConsignments,
  adminListCourierProviders,
  adminSetCourierProviderEnabled,
  adminTestCourierConnection,
  adminUpdateCourierConfig,
  type AdminConsignment,
  type AdminCourierConfig,
  type AdminCourierProvider,
} from '@/admin/api'
import { useAdminLocale } from '@/admin/i18n/AdminLocaleContext'
import { useToast } from '@/admin/components/Toast'
import Toggle from '@/admin/components/Toggle'
import { formatLongDate } from '@/admin/lib/date'

const PROVIDER_LABELS: Record<string, { nameKey: 'steadfastName' | 'pathaoName' | 'redxName'; descKey: 'steadfastDesc' | 'pathaoDesc' | 'redxDesc'; initial: string; bg: string; fg: string }> = {
  steadfast: { nameKey: 'steadfastName', descKey: 'steadfastDesc', initial: 'S', bg: '#0B1E4A', fg: '#F2CF63' },
  pathao: { nameKey: 'pathaoName', descKey: 'pathaoDesc', initial: 'P', bg: '#FDE8E6', fg: '#B42318' },
  redx: { nameKey: 'redxName', descKey: 'redxDesc', initial: 'R', bg: '#E3EEFB', fg: '#1B4F9C' },
}

const CONSIGNMENT_STATUS_CHIP: Record<string, string> = {
  pending: 'c-low',
  in_transit: 'c-info',
  delivered: 'c-ok',
  returned: 'c-out',
  cancelled: 'c-mute',
}

const CONSIGNMENT_STATUS_KEY: Record<string, 'statusPickupPending' | 'statusInTransit' | 'statusDelivered' | 'statusReturned' | 'statusCancelled'> = {
  pending: 'statusPickupPending',
  in_transit: 'statusInTransit',
  delivered: 'statusDelivered',
  returned: 'statusReturned',
  cancelled: 'statusCancelled',
}

export default function Courier() {
  const { locale, t, fmt } = useAdminLocale()
  const { flash } = useToast()
  const [providers, setProviders] = useState<AdminCourierProvider[]>([])
  const [config, setConfig] = useState<AdminCourierConfig | null>(null)
  const [consignments, setConsignments] = useState<AdminConsignment[]>([])
  const [summary, setSummary] = useState({ inTransit: 0, delivered: 0, returned: 0, pending: 0, deliverySuccessPct: null as number | null })
  const [apiKey, setApiKey] = useState('')
  const [apiSecret, setApiSecret] = useState('')
  const [pickupAddress, setPickupAddress] = useState('')

  function load() {
    adminListCourierProviders().then((res) => setProviders(res.providers))
    adminGetCourierConfig().then((res) => {
      setConfig(res.config)
      setPickupAddress(res.config.pickupAddress)
    })
    adminListConsignments(10).then((res) => {
      setConsignments(res.consignments)
      setSummary(res.summary)
    })
  }

  useEffect(load, [])

  async function toggleProvider(provider: AdminCourierProvider) {
    const next = !provider.isEnabled
    try {
      await adminSetCourierProviderEnabled(provider.code, next)
      flash(`${t(PROVIDER_LABELS[provider.code].nameKey)} ${next ? t('connectedToast') : t('disconnectedToast')}`)
      load()
    } catch (err) {
      flash(err instanceof Error ? err.message : 'Failed to update provider')
    }
  }

  async function testConnection() {
    try {
      const res = await adminTestCourierConnection()
      flash(res.message)
    } catch (err) {
      flash(err instanceof Error ? err.message : 'Connection test failed')
    }
  }

  async function saveCourierSettings() {
    try {
      await adminUpdateCourierConfig({
        apiKey: apiKey || undefined,
        apiSecret: apiSecret || undefined,
        pickupAddress,
        autoSend: config?.autoSend,
        collectCod: config?.collectCod,
        trackingSms: config?.trackingSms,
      })
      flash(t('courierSettingsSavedToast'))
      setApiKey('')
      setApiSecret('')
      load()
    } catch (err) {
      flash(err instanceof Error ? err.message : 'Failed to save settings')
    }
  }

  function setConfigFlag(key: 'autoSend' | 'collectCod' | 'trackingSms', value: boolean) {
    setConfig((prev) => (prev ? { ...prev, [key]: value } : prev))
    void adminUpdateCourierConfig({ [key]: value }).catch(() => {})
  }

  const steadfast = providers.find((p) => p.code === 'steadfast')

  return (
    <>
      <div className="tb">
        <div>
          <h1>{t('courierTitle')}</h1>
          <p className="desk">{t('courierSubtitle')}</p>
        </div>
      </div>

      <div className="stack">
        <div className="grid3">
          {providers.map((provider) => {
            const meta = PROVIDER_LABELS[provider.code]
            return (
              <div className="card" style={provider.isEnabled ? { border: '2px solid #0A4D3A' } : undefined} key={provider.code}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span style={{ width: 46, height: 46, borderRadius: 14, display: 'grid', placeItems: 'center', font: "800 18px 'Playfair Display',serif", background: meta.bg, color: meta.fg }}>
                    {meta.initial}
                  </span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <b style={{ display: 'block', fontSize: 17 }}>{t(meta.nameKey)}</b>
                    <small style={{ color: '#6B7494' }}>{t(meta.descKey)}</small>
                  </div>
                  <span className={`chip ${provider.isEnabled ? 'c-ok' : 'c-mute'}`}>{provider.isEnabled ? t('connectedChip') : t('notConnectedChip')}</span>
                </div>
                <div style={{ display: 'flex', gap: 10, marginTop: 16, flexWrap: 'wrap' }}>
                  <button type="button" className={`btn sm${provider.isEnabled ? '' : ' pri'}`} onClick={() => void toggleProvider(provider)}>
                    {provider.isEnabled ? t('disconnectButton') : t('connectButton')}
                  </button>
                  {provider.code === 'steadfast' && provider.isEnabled && (
                    <button type="button" className="btn sm" onClick={() => void testConnection()}>
                      {t('testConnectionButton')}
                    </button>
                  )}
                </div>
              </div>
            )
          })}
        </div>

        <div className="g12">
          <div className="stack">
            <div className="card">
              <div className="card-h">
                <h3>{t('steadfastConfigTitle')}</h3>
              </div>
              {config && (
                <>
                  <div className="stack" style={{ gap: 12 }}>
                    <div className="fld">
                      <label>
                        {t('apiKeyLabel')}
                        <input
                          className="inp"
                          type="text"
                          placeholder={config.apiKeyMasked ?? ''}
                          value={apiKey}
                          onChange={(e) => setApiKey(e.target.value)}
                        />
                      </label>
                    </div>
                    <div className="fld">
                      <label>
                        {t('secretKeyLabel')}
                        <input
                          className="inp"
                          type="text"
                          placeholder={config.apiSecretMasked ?? ''}
                          value={apiSecret}
                          onChange={(e) => setApiSecret(e.target.value)}
                        />
                      </label>
                    </div>
                    <div className="fld">
                      <label>
                        {t('webhookUrlLabel')}
                        <input className="inp" type="text" value={config.webhookPath} readOnly style={{ opacity: 0.7 }} />
                      </label>
                    </div>
                    <div className="fld">
                      <label>
                        {t('defaultPickupAddressLabel')}
                        <input className="inp" type="text" value={pickupAddress} onChange={(e) => setPickupAddress(e.target.value)} />
                      </label>
                    </div>
                  </div>
                  <div className="srow" style={{ marginTop: 8 }}>
                    <div className="tx">
                      <b>{t('autoSendLabel')}</b>
                      <small>{t('autoSendSmall')}</small>
                    </div>
                    <Toggle on={config.autoSend} onChange={(v) => setConfigFlag('autoSend', v)} label={t('autoSendLabel')} />
                  </div>
                  <div className="srow">
                    <div className="tx">
                      <b>{t('collectCodLabel')}</b>
                      <small>{t('collectCodSmall')}</small>
                    </div>
                    <Toggle on={config.collectCod} onChange={(v) => setConfigFlag('collectCod', v)} label={t('collectCodLabel')} />
                  </div>
                  <div className="srow">
                    <div className="tx">
                      <b>{t('trackingSmsLabel')}</b>
                      <small>{t('trackingSmsSmall')}</small>
                    </div>
                    <Toggle on={config.trackingSms} onChange={(v) => setConfigFlag('trackingSms', v)} label={t('trackingSmsLabel')} />
                  </div>
                  <div style={{ display: 'flex', gap: 10, marginTop: 14, flexWrap: 'wrap' }}>
                    <button type="button" className="btn pri" onClick={() => void saveCourierSettings()}>
                      {t('save')}
                    </button>
                    <button type="button" className="btn" onClick={() => void testConnection()}>
                      {t('testConnectionLong')}
                    </button>
                  </div>
                </>
              )}
            </div>
            {!steadfast?.isEnabled && (
              <div className="alert" role="status" style={{ marginBottom: 0 }}>
                <div className="t">
                  <small>{t('courierMockNotice')}</small>
                </div>
              </div>
            )}
          </div>

          <div className="stack">
            <div className="grid4" style={{ gridTemplateColumns: 'repeat(2,minmax(0,1fr))' }}>
              <div className="card kpi" style={{ padding: 16 }}>
                <div>
                  <small>{t('accountBalanceLabel')}</small>
                  <b style={{ fontSize: 24 }}>৳ {fmt(0)}</b>
                  <em style={{ color: '#6B7494' }}>{t('steadfastName')}</em>
                </div>
              </div>
              <div className="card kpi" style={{ padding: 16 }}>
                <div>
                  <small>{t('kpiDeliverySuccess')}</small>
                  <b style={{ fontSize: 24 }}>{summary.deliverySuccessPct !== null ? `${fmt(summary.deliverySuccessPct)}%` : '—'}</b>
                  <em style={{ color: '#0A4D3A' }}>{t('keepReturnsLow')}</em>
                </div>
              </div>
              <div className="card kpi" style={{ padding: 16 }}>
                <div>
                  <small>{t('inTransit')}</small>
                  <b style={{ fontSize: 24 }}>{fmt(summary.inTransit)}</b>
                  <em style={{ color: '#6B7494' }}>{t('inTransitConsignmentsLabel')}</em>
                </div>
              </div>
              <div className="card kpi" style={{ padding: 16 }}>
                <div>
                  <small>{t('returned')}</small>
                  <b style={{ fontSize: 24 }}>{fmt(summary.returned)}</b>
                  <em style={{ color: '#B42318' }}>{t('returnsThisMonthLabel')}</em>
                </div>
              </div>
            </div>
            <div className="card" style={{ padding: '16px 12px' }}>
              <div className="card-h" style={{ padding: '0 6px' }}>
                <h3>{t('recentConsignmentsTitle')}</h3>
              </div>
              <div className="row hd r-cour">
                <span>{t('colTracking')}</span>
                <span>{t('colOrder')}</span>
                <span>{t('colStatus')}</span>
                <span>{t('colCod')}</span>
                <span>{t('colDate')}</span>
              </div>
              {consignments.length === 0 ? (
                <p style={{ color: '#6B7494', padding: '14px 4px' }}>{t('noData')}</p>
              ) : (
                consignments.map((c) => (
                  <div className="row r-cour" key={c.id}>
                    <b>{c.trackingCode}</b>
                    <span className="hm">{c.orderNo}</span>
                    <span className={`chip ${CONSIGNMENT_STATUS_CHIP[c.status]}`} style={{ justifySelf: 'end' }}>
                      {t(CONSIGNMENT_STATUS_KEY[c.status])}
                    </span>
                    <span className="hm">{c.paymentStatus === 'paid' ? t('paidLabel') : c.codAmount > 0 ? `৳ ${fmt(c.codAmount)}` : '—'}</span>
                    <span className="hm">{formatLongDate(new Date(c.createdAt), locale)}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

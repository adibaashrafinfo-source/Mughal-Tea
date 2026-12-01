import { useEffect, useState } from 'react'
import {
  adminChangePassword,
  adminGetProfile,
  adminListSessions,
  adminRevokeSession,
  adminUpdateProfile,
  type AdminProfile,
  type AdminSession,
} from '@/admin/api'
import { useAdminAuth } from '@/admin/AdminAuthContext'
import { useAdminLocale } from '@/admin/i18n/AdminLocaleContext'
import { useToast } from '@/admin/components/Toast'
import Toggle from '@/admin/components/Toggle'
import { formatRelativeDay } from '@/admin/lib/date'

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('')
}

function monthsSince(iso: string): number {
  const created = new Date(iso)
  const now = new Date()
  return Math.max(0, (now.getFullYear() - created.getFullYear()) * 12 + (now.getMonth() - created.getMonth()))
}

export default function Profile() {
  const { logout } = useAdminAuth()
  const { locale, t, fmt, setLocale } = useAdminLocale()
  const { flash } = useToast()
  const [profile, setProfile] = useState<AdminProfile | null>(null)
  const [processedOrders, setProcessedOrders] = useState(0)
  const [sessions, setSessions] = useState<AdminSession[]>([])
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  function load() {
    adminGetProfile().then((res) => {
      setProfile(res.profile)
      setProcessedOrders(res.processedOrders)
      setName(res.profile.name)
      setPhone(res.profile.phone ?? '')
    })
    adminListSessions().then((res) => setSessions(res.sessions))
  }

  useEffect(load, [])

  async function saveInfo() {
    try {
      await adminUpdateProfile({ name, phone: phone || null })
      flash(t('profileSavedToast'))
      load()
    } catch (err) {
      flash(err instanceof Error ? err.message : 'Failed to save profile')
    }
  }

  async function toggleTwoFactor(next: boolean) {
    if (!profile) return
    setProfile({ ...profile, twoFactorEnabled: next })
    try {
      await adminUpdateProfile({ twoFactorEnabled: next })
    } catch {
      setProfile((prev) => (prev ? { ...prev, twoFactorEnabled: !next } : prev))
    }
  }

  async function changePassword() {
    if (newPassword !== confirmPassword) {
      flash(t('passwordsDontMatch'))
      return
    }
    try {
      await adminChangePassword(currentPassword, newPassword)
      flash(t('passwordUpdatedToast'))
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
    } catch (err) {
      flash(err instanceof Error ? err.message : 'Failed to change password')
    }
  }

  async function revokeSession(session: AdminSession) {
    try {
      await adminRevokeSession(session.id)
      load()
    } catch (err) {
      flash(err instanceof Error ? err.message : 'Failed to revoke session')
    }
  }

  if (!profile) {
    return (
      <>
        <div className="tb">
          <div>
            <h1>{t('profileTitle')}</h1>
          </div>
        </div>
        <p style={{ color: '#6B7494' }}>{t('loading')}</p>
      </>
    )
  }

  return (
    <>
      <div className="tb">
        <div>
          <h1>{t('profileTitle')}</h1>
          <p className="desk">{t('profileSubtitle')}</p>
        </div>
      </div>

      <div className="g12" style={{ alignItems: 'start' }}>
        <div className="stack">
          <div className="card" style={{ textAlign: 'center', padding: '28px 22px' }}>
            <span className="av" style={{ width: 92, height: 92, fontSize: 32, lineHeight: '92px', margin: '0 auto 14px', display: 'block', border: '4px solid #FBF1D4' }}>
              {initials(profile.name)}
            </span>
            <h2 style={{ font: "800 22px 'Noto Serif Bengali',serif", color: '#0B1E4A' }}>{profile.name}</h2>
            <p style={{ color: '#6B7494', margin: '4px 0 12px' }}>{profile.email}</p>
            <span className="chip c-gold">{profile.role === 'owner' ? t('roleOwner') : t('roleStaff')}</span>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 20 }}>
              <div style={{ background: '#FBF7EC', borderRadius: 14, padding: 12 }}>
                <b style={{ font: "800 20px 'Noto Serif Bengali',serif", color: '#0B1E4A', display: 'block' }}>{fmt(processedOrders)}</b>
                <small style={{ color: '#6B7494' }}>{t('processedOrdersLabel')}</small>
              </div>
              <div style={{ background: '#FBF7EC', borderRadius: 14, padding: 12 }}>
                <b style={{ font: "800 20px 'Noto Serif Bengali',serif", color: '#0B1E4A', display: 'block' }}>
                  {fmt(monthsSince(profile.createdAt))} {t('monthsSuffix')}
                </b>
                <small style={{ color: '#6B7494' }}>{t('memberSinceLabel')}</small>
              </div>
            </div>
            <button type="button" className="btn danger full" style={{ marginTop: 18 }} onClick={() => void logout()}>
              {t('logOutDemo')}
            </button>
          </div>
          <div className="card">
            <div className="card-h">
              <h3>{t('languageCardTitle')}</h3>
            </div>
            <div className="tabs">
              <button type="button" className={`pill${locale === 'bn' ? ' on' : ''}`} onClick={() => setLocale('bn')}>
                {t('bn')}
              </button>
              <button type="button" className={`pill${locale === 'en' ? ' on' : ''}`} onClick={() => setLocale('en')}>
                English
              </button>
            </div>
          </div>
        </div>

        <div className="stack">
          <div className="card">
            <div className="card-h">
              <h3>{t('personalInfoTitle')}</h3>
            </div>
            <div className="g2" style={{ gap: 12 }}>
              <div className="fld">
                <label>
                  {t('fullNameLabel')}
                  <input className="inp" type="text" value={name} onChange={(e) => setName(e.target.value)} />
                </label>
              </div>
              <div className="fld">
                <label>
                  {t('mobileLabel')}
                  <input className="inp" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
                </label>
              </div>
            </div>
            <div className="fld" style={{ marginTop: 12 }}>
              <label>
                {t('emailLabel')}
                <input className="inp" type="text" value={profile.email} readOnly title={t('emailReadonlyNote')} style={{ opacity: 0.7 }} />
              </label>
            </div>
            <button type="button" className="btn pri" style={{ marginTop: 16 }} onClick={() => void saveInfo()}>
              {t('saveInfoButton')}
            </button>
          </div>

          <div className="card">
            <div className="card-h">
              <h3>{t('passwordSecurityTitle')}</h3>
            </div>
            <div className="stack" style={{ gap: 12 }}>
              <div className="fld">
                <label>
                  {t('currentPassword')}
                  <input className="inp" type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} />
                </label>
              </div>
              <div className="g2" style={{ gap: 12 }}>
                <div className="fld">
                  <label>
                    {t('newPassword')}
                    <input className="inp" type="password" placeholder={t('minEightChars')} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
                  </label>
                </div>
                <div className="fld">
                  <label>
                    {t('confirmPasswordLabel')}
                    <input className="inp" type="password" placeholder={t('retypeLabel')} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />
                  </label>
                </div>
              </div>
            </div>
            <div className="srow" style={{ marginTop: 12 }}>
              <div className="tx">
                <b>{t('twoFactorAuth')}</b>
                <small>{t('twoFactorSmall')}</small>
              </div>
              <Toggle on={profile.twoFactorEnabled} onChange={(v) => void toggleTwoFactor(v)} label={t('twoFactorAuth')} />
            </div>
            <button type="button" className="btn" style={{ marginTop: 12 }} onClick={() => void changePassword()}>
              {t('changePasswordButton')}
            </button>
          </div>

          <div className="card">
            <div className="card-h">
              <h3>{t('recentLoginsTitle')}</h3>
            </div>
            {sessions.map((s) => (
              <div className="srow" key={s.id}>
                <div className="tx">
                  <b>{s.deviceLabel}</b>
                  <small>{s.isCurrent ? t('activeNowLabel') : formatRelativeDay(s.createdAt, locale, t('today'), t('yesterday'))}</small>
                </div>
                {s.isCurrent ? (
                  <span className="chip c-ok">{t('thisDeviceChip')}</span>
                ) : s.revoked ? (
                  <span className="chip c-mute">{t('signedOutChip')}</span>
                ) : (
                  <button type="button" className="btn sm" onClick={() => void revokeSession(s)}>
                    {t('revoke')}
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  )
}

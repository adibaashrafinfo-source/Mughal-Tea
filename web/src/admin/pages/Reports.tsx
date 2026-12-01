import { useAdminLocale } from '@/admin/i18n/AdminLocaleContext'

export default function Reports() {
  const { t } = useAdminLocale()
  return (
    <>
      <div className="tb">
        <div>
          <h1>{t('reportsTitle')}</h1>
        </div>
      </div>
      <div className="card">
        <p style={{ color: '#6B7494' }}>{t('loading')}</p>
      </div>
    </>
  )
}

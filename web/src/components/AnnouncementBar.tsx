import { content } from '@/lib/content'
import { useLocale } from '@/i18n/LocaleContext'

export default function AnnouncementBar() {
  const { t } = useLocale()
  return (
    <div
      style={{
        background: '#07142F',
        color: '#F2CF63',
        fontSize: 14,
        fontWeight: 500,
        padding: '10px 24px',
        display: 'flex',
        flexWrap: 'wrap',
        gap: '8px 28px',
        justifyContent: 'center',
        textAlign: 'center',
      }}
    >
      {content.announcement.map((item, i) => (
        <span key={i}>{t(item)}</span>
      ))}
    </div>
  )
}

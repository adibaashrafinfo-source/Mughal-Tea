import { useEffect, useState } from 'react'
import { content } from '@/lib/content'
import { useLocale } from '@/i18n/LocaleContext'

export default function AnnouncementBar() {
  const { t } = useLocale()
  const [active, setActive] = useState(0)
  const count = content.announcement.length

  useEffect(() => {
    if (count <= 1) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const id = window.setInterval(() => setActive((i) => (i + 1) % count), 3400)
    return () => window.clearInterval(id)
  }, [count])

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
        <span key={i} className={`mt-announce-item${i === active ? ' active' : ''}`}>
          {t(item)}
        </span>
      ))}
    </div>
  )
}

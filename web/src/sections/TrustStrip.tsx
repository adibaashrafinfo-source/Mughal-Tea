import { content } from '@/lib/content'
import { useLocale } from '@/i18n/LocaleContext'
import Icon from '@/components/Icon'

export default function TrustStrip() {
  const { t } = useLocale()
  return (
    <section style={{ background: '#fff', borderBottom: '1px solid #EDE5CC' }}>
      <div className="mt-trust-grid" style={{ maxWidth: 1200, margin: '0 auto', padding: '28px 24px', display: 'flex', flexWrap: 'wrap', gap: '20px 12px', justifyContent: 'space-between' }}>
        {content.trust.map((item, i) => (
          <div key={i} className="mt-trust-item" style={{ flex: '1 1 230px', display: 'flex', alignItems: 'center', gap: 14 }}>
            <span style={{ flex: 'none', width: 52, height: 52, borderRadius: '50%', background: '#FBF1D4', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Icon name={item.icon as keyof typeof content.icons} size={26} stroke="#8A6200" strokeWidth={1.7} />
            </span>
            <span>
              <span style={{ display: 'block', fontWeight: 700, fontSize: 17 }}>{t(item.title)}</span>
              <span style={{ display: 'block', fontSize: 14, color: '#5B6784' }}>{t(item.sub)}</span>
            </span>
          </div>
        ))}
      </div>
    </section>
  )
}

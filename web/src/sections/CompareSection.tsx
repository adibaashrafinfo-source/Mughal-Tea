import { content, getProductsSorted, type Localized } from '@/lib/content'
import { useLocale } from '@/i18n/LocaleContext'

export default function CompareSection() {
  const { t } = useLocale()
  const section = content.compareSection as { eyebrow: Localized; title: Localized; sub: Localized; swipeHint: Localized; rows: Record<string, Localized> }
  const products = getProductsSorted()

  const rowKeys: Array<keyof typeof section.rows> = ['teaCategory', 'mainAppeal', 'suitability', 'packaging']

  return (
    <section id="compare" style={{ padding: '88px 24px', background: '#fff', borderTop: '1px solid #EDE5CC' }}>
      <div style={{ maxWidth: 1000, margin: '0 auto' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ color: '#8A6200', fontWeight: 700, fontSize: 16, letterSpacing: '.1em' }}>{t(section.eyebrow)}</div>
          <h2 style={{ fontFamily: "'Noto Serif Bengali',serif", fontWeight: 800, fontSize: 42, lineHeight: 1.3, margin: '12px 0 0', color: '#0B1E4A' }}>
            {t(section.title)}
          </h2>
          <p style={{ fontSize: 18, color: '#5B6784', margin: '12px 0 0' }}>{t(section.sub)}</p>
        </div>
        <div className="mt-compare-hint" style={{ textAlign: 'right', fontSize: 14, fontWeight: 600, color: '#8A6200', margin: '16px 2px 0' }}>
          {t(section.swipeHint)}
        </div>
        <div className="mt-compare-scroll" style={{ position: 'relative', marginTop: 10, border: '1px solid #EDE5CC', borderRadius: 24, overflow: 'hidden' }}>
          <div style={{ overflowX: 'auto', borderRadius: 24 }}>
          <div role="table" aria-label="Gold, Diamond ও Silver তুলনা" style={{ minWidth: 680 }}>
            <div role="row" style={{ display: 'grid', gridTemplateColumns: 'repeat(4,minmax(0,1fr))', background: '#0B1E4A', color: '#F2CF63', fontWeight: 700, fontSize: 18 }}>
              <div role="columnheader" style={{ padding: '20px 22px' }}>
                {t({ bn: 'বৈশিষ্ট্য', en: 'Feature' })}
              </div>
              {products.map((p) => (
                <div role="columnheader" key={p.id} style={{ padding: '20px 22px' }}>
                  {p.name.replace('Mughal ', '')}
                </div>
              ))}
            </div>
            {rowKeys.map((key) => (
              <div
                role="row"
                key={key}
                style={{ display: 'grid', gridTemplateColumns: 'repeat(4,minmax(0,1fr))', borderTop: '1px solid #EDE5CC', fontSize: 16, lineHeight: 1.5 }}
              >
                <div role="rowheader" style={{ padding: '18px 22px', fontWeight: 700, color: '#0B1E4A', background: '#FBF7EC' }}>
                  {t(section.rows[key])}
                </div>
                {products.map((p) => {
                  const value = p.compare[key as keyof typeof p.compare]
                  return (
                    <div role="cell" key={p.id} style={{ padding: '18px 22px' }}>
                      {typeof value === 'string' ? value : t(value as Localized)}
                    </div>
                  )
                })}
              </div>
            ))}
          </div>
          </div>
          <div className="mt-compare-fade" aria-hidden="true" />
        </div>
      </div>
    </section>
  )
}

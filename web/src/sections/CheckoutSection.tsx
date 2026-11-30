import { useState, type CSSProperties } from 'react'
import { content, type Localized } from '@/lib/content'
import { useLocale } from '@/i18n/LocaleContext'
import { formatMoney } from '@/lib/money'

type CheckoutCopy = {
  eyebrow: Localized
  title: Localized
  sub: Localized
  deliveryInfo: Localized
  fields: Record<string, Localized>
  zoneTitle: Localized
  payTitle: Localized
  summaryTitle: Localized
  subtotal: Localized
  delivery: Localized
  total: Localized
  confirm: Localized
}

const DISTRICT_TO_ZONE: Record<string, string> = {
  chattogram: 'ctg',
  dhaka: 'dhaka',
}

export default function CheckoutSection() {
  const { t, locale } = useLocale()
  const copy = content.checkout as unknown as CheckoutCopy
  const zones = content.commerce.zones
  const payments = content.commerce.payments.filter((p) => p.enabledPhase1)

  const [district, setDistrict] = useState(content.commerce.districts[0][0])
  const [zone, setZone] = useState(DISTRICT_TO_ZONE[district] ?? 'out')
  const [payment, setPayment] = useState(payments[0]?.id ?? 'cod')

  const handleDistrictChange = (value: string) => {
    setDistrict(value)
    setZone(DISTRICT_TO_ZONE[value] ?? 'out')
  }

  return (
    <section id="checkout" style={{ padding: '96px 24px', background: '#F4EEDC' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ color: '#8A6200', fontWeight: 700, fontSize: 16, letterSpacing: '.1em' }}>{t(copy.eyebrow)}</div>
          <h2 style={{ fontFamily: "'Noto Serif Bengali',serif", fontWeight: 800, fontSize: 42, lineHeight: 1.3, margin: '12px 0 0', color: '#0B1E4A' }}>
            {t(copy.title)}
          </h2>
          <p style={{ fontSize: 18, color: '#5B6784', margin: '12px 0 0' }}>{t(copy.sub)}</p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 28, marginTop: 48, alignItems: 'flex-start' }}>
          <form
            onSubmit={(e) => e.preventDefault()}
            style={{ flex: '1 1 560px', minWidth: 0, background: '#fff', borderRadius: 28, padding: 36, border: '1px solid #EDE5CC', display: 'flex', flexDirection: 'column', gap: 20 }}
          >
            <h3 style={{ fontFamily: "'Noto Serif Bengali',serif", fontWeight: 700, fontSize: 24, margin: 0, color: '#0B1E4A' }}>{t(copy.deliveryInfo)}</h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16 }}>
              <div style={{ flex: '1 1 240px', display: 'flex', flexDirection: 'column', gap: 6 }}>
                <label htmlFor="f-name" style={{ fontWeight: 600, fontSize: 15 }}>
                  {t(copy.fields.name)}
                </label>
                <input id="f-name" name="name" type="text" style={fieldStyle} />
              </div>
              <div style={{ flex: '1 1 240px', display: 'flex', flexDirection: 'column', gap: 6 }}>
                <label htmlFor="f-phone" style={{ fontWeight: 600, fontSize: 15 }}>
                  {t(copy.fields.phone)}
                </label>
                <input id="f-phone" name="phone" type="tel" placeholder="০১XXXXXXXXX" style={fieldStyle} />
              </div>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16 }}>
              <div style={{ flex: '1 1 240px', display: 'flex', flexDirection: 'column', gap: 6 }}>
                <label htmlFor="f-div" style={{ fontWeight: 600, fontSize: 15 }}>
                  {t(copy.fields.district)}
                </label>
                <select id="f-div" name="district" value={district} onChange={(e) => handleDistrictChange(e.target.value)} style={fieldStyle}>
                  {content.commerce.districts.map(([id, bn, en]) => (
                    <option key={id} value={id}>
                      {locale === 'bn' ? bn : en}
                    </option>
                  ))}
                </select>
              </div>
              <div style={{ flex: '1 1 240px', display: 'flex', flexDirection: 'column', gap: 6 }}>
                <label htmlFor="f-up" style={{ fontWeight: 600, fontSize: 15 }}>
                  {t(copy.fields.thana)}
                </label>
                <input id="f-up" name="thana" type="text" style={fieldStyle} />
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <label htmlFor="f-addr" style={{ fontWeight: 600, fontSize: 15 }}>
                {t(copy.fields.address)}
              </label>
              <textarea id="f-addr" name="address" rows={2} style={{ ...fieldStyle, height: 'auto', padding: '14px 16px', resize: 'vertical' }} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <label htmlFor="f-note" style={{ fontWeight: 600, fontSize: 15 }}>
                {t(copy.fields.note)}
              </label>
              <input id="f-note" name="note" type="text" style={fieldStyle} />
            </div>

            <div>
              <div style={{ fontWeight: 700, fontSize: 17, marginBottom: 10, color: '#0B1E4A' }}>{t(copy.zoneTitle)}</div>
              <div role="group" aria-label={t(copy.zoneTitle)} style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                {zones.map((z) => {
                  const selected = z.id === zone
                  return (
                    <button
                      key={z.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setZone(z.id)}
                      style={{
                        flex: '1 1 170px',
                        minHeight: 64,
                        borderRadius: 14,
                        padding: '8px 14px',
                        textAlign: 'left',
                        cursor: 'pointer',
                        background: selected ? '#FBF1D4' : '#FFFEFA',
                        color: '#0B1E4A',
                        border: selected ? '2px solid #D9A520' : '1.5px solid #D9D2BE',
                      }}
                    >
                      <span style={{ display: 'block', fontWeight: 600, fontSize: 15 }}>{t(z.label)}</span>
                      <span style={{ display: 'block', fontSize: 14 }}>{formatMoney(z.fee, locale)}</span>
                    </button>
                  )
                })}
              </div>
            </div>

            <div>
              <div style={{ fontWeight: 700, fontSize: 17, marginBottom: 10, color: '#0B1E4A' }}>{t(copy.payTitle)}</div>
              <div role="group" aria-label={t(copy.payTitle)} style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                {payments.map((m) => {
                  const selected = m.id === payment
                  return (
                    <button
                      key={m.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setPayment(m.id)}
                      style={{
                        flex: '1 1 130px',
                        minHeight: 52,
                        borderRadius: 14,
                        fontWeight: 600,
                        fontSize: 15,
                        cursor: 'pointer',
                        background: selected ? '#FBF1D4' : '#FFFEFA',
                        color: '#0B1E4A',
                        border: selected ? '2px solid #D9A520' : '1.5px solid #D9D2BE',
                      }}
                    >
                      {t(m.label)}
                    </button>
                  )
                })}
              </div>
            </div>
          </form>

          <aside
            aria-label={t(copy.summaryTitle)}
            style={{ flex: '1 1 380px', minWidth: 0, background: '#0B1E4A', color: '#fff', borderRadius: 28, padding: 32, display: 'flex', flexDirection: 'column', gap: 18 }}
          >
            <h3 style={{ fontFamily: "'Noto Serif Bengali',serif", fontWeight: 700, fontSize: 24, margin: 0, color: '#F2CF63' }}>{t(copy.summaryTitle)}</h3>
            <div style={{ textAlign: 'center', padding: '32px 0', display: 'flex', flexDirection: 'column', gap: 14, alignItems: 'center' }}>
              <p style={{ fontSize: 16, color: '#C9D2EA', margin: 0 }}>{t(content.ui.cartEmpty)}</p>
              <a
                href="#products"
                style={{
                  minHeight: 50,
                  padding: '0 28px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  borderRadius: 14,
                  background: '#D9A520',
                  color: '#0B1E4A',
                  fontWeight: 700,
                  fontSize: 16,
                }}
              >
                {t(content.productsSection.title as Localized)}
              </a>
            </div>
          </aside>
        </div>
      </div>
    </section>
  )
}

const fieldStyle: CSSProperties = {
  minHeight: 52,
  padding: '0 16px',
  border: '1.5px solid #D9D2BE',
  borderRadius: 12,
  font: "500 16px 'Hind Siliguri',sans-serif",
  background: '#FFFEFA',
}

import { useRef, useState, type CSSProperties, type FormEvent, type ReactNode } from 'react'
import { content, type Localized } from '@/lib/content'
import { useLocale } from '@/i18n/LocaleContext'
import { formatMoney } from '@/lib/money'
import { formatNumber } from '@/lib/digits'
import { isValidBdPhone } from '@/lib/phone'
import { useCart } from '@/cart/CartContext'
import { resolveLines, cartSubtotal } from '@/cart/selectors'
import { calcDelivery } from '@/lib/money'
import { usePricing } from '@/data/PricingContext'
import { USE_MOCK, submitOrder } from '@/lib/api'
import { CloseIcon } from '@/components/WhatsAppIcon'

type CheckoutCopy = {
  eyebrow: Localized
  title: Localized
  sub: Localized
  deliveryInfo: Localized
  fields: Record<string, Localized>
  zoneTitle: Localized
  payTitle: Localized
  summaryTitle: Localized
  freeBarMore: Localized
  freeBarDone: Localized
  subtotal: Localized
  delivery: Localized
  free: Localized
  total: Localized
  confirm: Localized
  payNote: Localized
  success: {
    title: Localized
    text: Localized
    orderNo: Localized
    again: Localized
  }
  validation: {
    required: Localized
    phone: Localized
  }
}

const DISTRICT_TO_ZONE: Record<string, string> = {
  chattogram: 'ctg',
  dhaka: 'dhaka',
}

interface FormState {
  name: string
  phone: string
  thana: string
  address: string
  note: string
  trxId: string
  website: string // honeypot — real users never see or fill this
}

const EMPTY_FORM: FormState = { name: '', phone: '', thana: '', address: '', note: '', trxId: '', website: '' }

function generateMockOrderNo(): string {
  const yy = new Date().getFullYear().toString().slice(-2)
  const n = Math.floor(100000 + Math.random() * 900000)
  return `MT-${yy}-${n}`
}

export default function CheckoutSection() {
  const { t, locale } = useLocale()
  const copy = content.checkout as unknown as CheckoutCopy
  const { zones, freeDeliveryThreshold, payments: merchantNumbers, getVariant } = usePricing()
  const payments = content.commerce.payments
  const { lines, setQty, removeItem, clear } = useCart()

  const [district, setDistrict] = useState(content.commerce.districts[0][0])
  const [zone, setZone] = useState(DISTRICT_TO_ZONE[district] ?? 'out')
  const [payment, setPayment] = useState<string>('cod')
  const [form, setForm] = useState<FormState>(EMPTY_FORM)
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({})
  const [serverError, setServerError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [orderNo, setOrderNo] = useState<string | null>(null)

  const nameRef = useRef<HTMLInputElement>(null)
  const phoneRef = useRef<HTMLInputElement>(null)
  const thanaRef = useRef<HTMLInputElement>(null)
  const addressRef = useRef<HTMLTextAreaElement>(null)
  const trxIdRef = useRef<HTMLInputElement>(null)

  const resolved = resolveLines(lines, getVariant)
  const subtotal = cartSubtotal(lines, getVariant)
  const selectedZoneFee = zones.find((z) => z.id === zone)?.fee ?? 0
  const totals = calcDelivery(subtotal, selectedZoneFee, freeDeliveryThreshold)
  const selectedPayment = payments.find((p) => p.id === payment)
  const needsTrxId = selectedPayment?.mode === 'manual-trxid'
  const merchantNumber = payment === 'bkash' ? merchantNumbers.bkash : payment === 'nagad' ? merchantNumbers.nagad : null

  const handleDistrictChange = (value: string) => {
    setDistrict(value)
    setZone(DISTRICT_TO_ZONE[value] ?? 'out')
  }

  const updateField = (field: keyof FormState) => (e: { target: { value: string } }) => {
    setForm((f) => ({ ...f, [field]: e.target.value }))
  }

  const validate = (): boolean => {
    const next: Partial<Record<keyof FormState, string>> = {}
    const required = t(copy.validation.required)
    if (!form.name.trim()) next.name = required
    if (!form.phone.trim()) next.phone = required
    else if (!isValidBdPhone(form.phone)) next.phone = t(copy.validation.phone)
    if (!form.thana.trim()) next.thana = required
    if (!form.address.trim()) next.address = required
    if (needsTrxId && !form.trxId.trim()) next.trxId = required

    setErrors(next)

    if (next.name) nameRef.current?.focus()
    else if (next.phone) phoneRef.current?.focus()
    else if (next.thana) thanaRef.current?.focus()
    else if (next.address) addressRef.current?.focus()
    else if (next.trxId) trxIdRef.current?.focus()

    return Object.keys(next).length === 0
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (submitting || lines.length === 0) return
    if (!validate()) return

    setSubmitting(true)
    setServerError(null)

    if (USE_MOCK) {
      // No backend configured (VITE_USE_MOCK=1) — simulate the round trip locally.
      window.setTimeout(() => {
        setOrderNo(generateMockOrderNo())
        clear()
        setForm(EMPTY_FORM)
        setSubmitting(false)
      }, 600)
      return
    }

    try {
      const result = await submitOrder({
        name: form.name,
        phone: form.phone,
        district,
        thana: form.thana,
        address: form.address,
        note: form.note || undefined,
        zoneId: zone,
        paymentMethod: payment,
        trxId: needsTrxId ? form.trxId : undefined,
        locale,
        items: resolved
          .filter((l) => l.variantId !== null)
          .map((l) => ({ variantId: l.variantId as number, qty: l.qty })),
        website: form.website,
      })

      if (result.ok) {
        setOrderNo(result.orderNo)
        clear()
        setForm(EMPTY_FORM)
      } else if ('errors' in result) {
        const { zoneId, paymentMethod, items, district: districtErr, ...fieldErrors } = result.errors
        setErrors(fieldErrors as Partial<Record<keyof FormState, string>>)
        setServerError(zoneId || paymentMethod || items || districtErr || null)
      } else {
        setServerError(result.error)
      }
    } catch {
      setServerError(locale === 'bn' ? 'সার্ভারে সংযোগ করা যায়নি, আবার চেষ্টা করুন' : 'Could not reach the server, please try again')
    } finally {
      setSubmitting(false)
    }
  }

  const handleOrderMore = () => {
    setOrderNo(null)
    document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' })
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

        {orderNo ? (
          <div style={{ maxWidth: 560, margin: '48px auto 0', background: '#fff', borderRadius: 28, padding: 48, border: '1px solid #EDE5CC', textAlign: 'center' }}>
            <span style={{ display: 'inline-flex', width: 64, height: 64, borderRadius: '50%', background: '#0B1E4A', alignItems: 'center', justifyContent: 'center' }}>
              <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#F2CF63" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M5 12l5 5 9-10" />
              </svg>
            </span>
            <h3 style={{ fontFamily: "'Noto Serif Bengali',serif", fontWeight: 800, fontSize: 28, margin: '20px 0 0', color: '#0B1E4A' }}>{t(copy.success.title)}</h3>
            <p style={{ fontSize: 16, color: '#5B6784', margin: '10px 0 0' }}>{t(copy.success.text)}</p>
            <p style={{ fontSize: 18, fontWeight: 700, color: '#0B1E4A', margin: '18px 0 0' }}>
              {t(copy.success.orderNo)}: <span style={{ color: '#8A6200' }}>{orderNo}</span>
            </p>
            <button
              type="button"
              onClick={handleOrderMore}
              style={{ marginTop: 24, minHeight: 52, padding: '0 32px', borderRadius: 14, border: 0, background: '#D9A520', color: '#0B1E4A', fontWeight: 700, fontSize: 16, cursor: 'pointer' }}
            >
              {t(copy.success.again)}
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 28, marginTop: 48, alignItems: 'flex-start' }}>
            <form
              onSubmit={handleSubmit}
              noValidate
              style={{ flex: '1 1 560px', minWidth: 0, background: '#fff', borderRadius: 28, padding: 36, border: '1px solid #EDE5CC', display: 'flex', flexDirection: 'column', gap: 20 }}
            >
              <h3 style={{ fontFamily: "'Noto Serif Bengali',serif", fontWeight: 700, fontSize: 24, margin: 0, color: '#0B1E4A' }}>{t(copy.deliveryInfo)}</h3>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16 }}>
                <Field label={t(copy.fields.name)} error={errors.name} id="f-name">
                  <input ref={nameRef} id="f-name" name="name" type="text" value={form.name} onChange={updateField('name')} aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? 'f-name-err' : undefined} style={fieldStyle} />
                </Field>
                <Field label={t(copy.fields.phone)} error={errors.phone} id="f-phone">
                  <input
                    ref={phoneRef}
                    id="f-phone"
                    name="phone"
                    type="tel"
                    placeholder="০১XXXXXXXXX"
                    value={form.phone}
                    onChange={updateField('phone')}
                    aria-invalid={Boolean(errors.phone)}
                    aria-describedby={errors.phone ? 'f-phone-err' : undefined}
                    style={fieldStyle}
                  />
                </Field>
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
                <Field label={t(copy.fields.thana)} error={errors.thana} id="f-up">
                  <input ref={thanaRef} id="f-up" name="thana" type="text" value={form.thana} onChange={updateField('thana')} aria-invalid={Boolean(errors.thana)} aria-describedby={errors.thana ? 'f-up-err' : undefined} style={fieldStyle} />
                </Field>
              </div>
              <Field label={t(copy.fields.address)} error={errors.address} id="f-addr">
                <textarea
                  ref={addressRef}
                  id="f-addr"
                  name="address"
                  rows={2}
                  value={form.address}
                  onChange={updateField('address')}
                  aria-invalid={Boolean(errors.address)}
                  aria-describedby={errors.address ? 'f-addr-err' : undefined}
                  style={{ ...fieldStyle, height: 'auto', padding: '14px 16px', resize: 'vertical' }}
                />
              </Field>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <label htmlFor="f-note" style={{ fontWeight: 600, fontSize: 15 }}>
                  {t(copy.fields.note)}
                </label>
                <input id="f-note" name="note" type="text" value={form.note} onChange={updateField('note')} style={fieldStyle} />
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
                    const disabled = !m.enabledPhase1
                    return (
                      <button
                        key={m.id}
                        type="button"
                        aria-pressed={selected}
                        disabled={disabled}
                        onClick={() => !disabled && setPayment(m.id)}
                        title={disabled ? 'শীঘ্রই আসছে / Coming soon' : undefined}
                        style={{
                          flex: '1 1 130px',
                          minHeight: 52,
                          borderRadius: 14,
                          fontWeight: 600,
                          fontSize: 15,
                          cursor: disabled ? 'not-allowed' : 'pointer',
                          opacity: disabled ? 0.5 : 1,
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

              {needsTrxId && (
                <>
                  {merchantNumber && (
                    <div style={{ fontSize: 15, color: '#0B1E4A', background: '#FBF1D4', borderRadius: 12, padding: '12px 16px' }}>
                      {t(selectedPayment!.label)} {locale === 'bn' ? 'নম্বর' : 'number'}: <strong>{merchantNumber}</strong>
                    </div>
                  )}
                  <Field label={t(copy.fields.trxid)} error={errors.trxId} id="f-trxid">
                    <input
                      ref={trxIdRef}
                      id="f-trxid"
                      name="trxid"
                      type="text"
                      value={form.trxId}
                      onChange={updateField('trxId')}
                      aria-invalid={Boolean(errors.trxId)}
                      aria-describedby={errors.trxId ? 'f-trxid-err' : undefined}
                      style={fieldStyle}
                    />
                  </Field>
                </>
              )}

              {/* Honeypot: hidden from real visitors, naive bots fill every field. */}
              <input
                type="text"
                name="website"
                value={form.website}
                onChange={updateField('website')}
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                style={{ position: 'absolute', left: '-9999px', width: 1, height: 1, opacity: 0 }}
              />

              {serverError && (
                <div role="alert" style={{ color: '#B3261E', fontWeight: 600, fontSize: 15, background: '#FDEDEC', borderRadius: 12, padding: '12px 16px' }}>
                  {serverError}
                </div>
              )}
            </form>

            <aside
              aria-label={t(copy.summaryTitle)}
              style={{ flex: '1 1 380px', minWidth: 0, background: '#0B1E4A', color: '#fff', borderRadius: 28, padding: 32, display: 'flex', flexDirection: 'column', gap: 18 }}
            >
              <h3 style={{ fontFamily: "'Noto Serif Bengali',serif", fontWeight: 700, fontSize: 24, margin: 0, color: '#F2CF63' }}>{t(copy.summaryTitle)}</h3>

              {resolved.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '32px 0', display: 'flex', flexDirection: 'column', gap: 14, alignItems: 'center' }}>
                  <p style={{ fontSize: 16, color: '#C9D2EA', margin: 0 }}>{t(content.ui.cartEmpty)}</p>
                  <a
                    href="#products"
                    style={{ minHeight: 50, padding: '0 28px', display: 'inline-flex', alignItems: 'center', borderRadius: 14, background: '#D9A520', color: '#0B1E4A', fontWeight: 700, fontSize: 16 }}
                  >
                    {t(content.productsSection.title as Localized)}
                  </a>
                </div>
              ) : (
                <>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                    {resolved.map((line) => (
                      <div key={`${line.productId}-${line.sizeGrams}`} style={{ display: 'flex', alignItems: 'center', gap: 12, borderBottom: '1px solid rgba(255,255,255,.14)', paddingBottom: 14 }}>
                        <img src={line.product.image} alt="" style={{ flex: 'none', width: 44, height: 58, objectFit: 'cover', borderRadius: 8, background: '#fff' }} />
                        <span style={{ flex: 1, minWidth: 0 }}>
                          <span style={{ display: 'block', fontWeight: 600, fontSize: 16 }}>{line.product.name}</span>
                          <span style={{ display: 'block', fontSize: 14, color: '#C9D2EA' }}>
                            {t(content.ui.grams, { n: formatNumber(line.sizeGrams, locale) })} · {formatMoney(line.unitPrice, locale)}
                          </span>
                          <span style={{ display: 'inline-flex', alignItems: 'center', marginTop: 6, border: '1px solid rgba(255,255,255,.35)', borderRadius: 999 }}>
                            <button
                              type="button"
                              aria-label="কমান"
                              onClick={() => setQty(line.productId, line.sizeGrams, line.qty - 1)}
                              style={{ width: 36, height: 36, border: 0, background: 'transparent', color: '#fff', fontSize: 18, cursor: 'pointer' }}
                            >
                              −
                            </button>
                            <span style={{ minWidth: 22, textAlign: 'center', fontWeight: 600 }}>{formatNumber(line.qty, locale)}</span>
                            <button
                              type="button"
                              aria-label="বাড়ান"
                              onClick={() => setQty(line.productId, line.sizeGrams, line.qty + 1)}
                              style={{ width: 36, height: 36, border: 0, background: 'transparent', color: '#fff', fontSize: 18, cursor: 'pointer' }}
                            >
                              +
                            </button>
                          </span>
                        </span>
                        <span style={{ fontWeight: 700, fontSize: 17, color: '#F2CF63' }}>{formatMoney(line.lineTotal, locale)}</span>
                        <button type="button" aria-label="মুছুন" onClick={() => removeItem(line.productId, line.sizeGrams)} style={{ width: 36, height: 36, border: 0, background: 'transparent', cursor: 'pointer' }}>
                          <CloseIcon />
                        </button>
                      </div>
                    ))}
                  </div>

                  <div style={{ background: 'rgba(255,255,255,.08)', borderRadius: 14, padding: '14px 16px' }}>
                    <div style={{ fontSize: 14, color: '#E6EBF8' }}>
                      {totals.isFree ? t(copy.freeBarDone) : t(copy.freeBarMore, { amount: formatNumber(totals.freeLeft, locale) })}
                    </div>
                    <div style={{ height: 8, borderRadius: 99, background: 'rgba(255,255,255,.18)', marginTop: 8, overflow: 'hidden' }}>
                      <div style={{ height: '100%', borderRadius: 99, background: '#F2CF63', width: `${totals.freePct}%` }} />
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 16 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: '#C9D2EA' }}>{t(copy.subtotal)}</span>
                      <span>{formatMoney(totals.subtotal, locale)}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: '#C9D2EA' }}>{t(copy.delivery)}</span>
                      <span>{totals.isFree ? t(copy.free) : formatMoney(totals.delivery, locale)}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid rgba(255,255,255,.2)', paddingTop: 14, fontWeight: 700, fontSize: 22 }}>
                      <span>{t(copy.total)}</span>
                      <span style={{ color: '#F2CF63' }}>{formatMoney(totals.total, locale)}</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleSubmit}
                    disabled={submitting}
                    style={{
                      minHeight: 58,
                      borderRadius: 14,
                      border: 0,
                      background: '#D9A520',
                      color: '#0B1E4A',
                      fontWeight: 700,
                      fontSize: 19,
                      cursor: submitting ? 'default' : 'pointer',
                      opacity: submitting ? 0.7 : 1,
                      boxShadow: '0 12px 28px rgba(217,165,32,.3)',
                    }}
                  >
                    {t(copy.confirm)}
                  </button>
                  <div style={{ fontSize: 14, color: '#C9D2EA', textAlign: 'center' }}>
                    {t(copy.payNote, { method: selectedPayment ? t(selectedPayment.label) : '' })}
                  </div>
                </>
              )}
            </aside>
          </div>
        )}
      </div>
    </section>
  )
}

function Field({ label, error, id, children }: { label: string; error?: string; id: string; children: ReactNode }) {
  return (
    <div style={{ flex: '1 1 240px', display: 'flex', flexDirection: 'column', gap: 6 }}>
      <label htmlFor={id} style={{ fontWeight: 600, fontSize: 15 }}>
        {label}
      </label>
      {children}
      {error && (
        <span id={`${id}-err`} role="alert" style={{ color: '#B3261E', fontSize: 13, fontWeight: 600 }}>
          {error}
        </span>
      )}
    </div>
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

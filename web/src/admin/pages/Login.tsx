import { useState, type FormEvent } from 'react'
import { useAdminAuth } from '@/admin/AdminAuthContext'
import { USE_MOCK } from '@/lib/api'

export default function Login() {
  const { login } = useAdminAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const fillDemo = () => {
    setEmail('demo@mughaltea.com')
    setPassword('demo')
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    try {
      await login(email, password)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0B1E4A' }}>
      <form
        onSubmit={handleSubmit}
        style={{ background: '#fff', borderRadius: 24, padding: 40, width: 360, display: 'flex', flexDirection: 'column', gap: 16 }}
      >
        <h1 style={{ margin: 0, fontSize: 22, color: '#0B1E4A', fontFamily: "'Noto Serif Bengali', serif" }}>Mughal Tea Admin</h1>
        {USE_MOCK && (
          <div style={{ background: '#FBF1D4', border: '1.5px solid #D9A520', borderRadius: 12, padding: '10px 14px', fontSize: 13, color: '#6B5200', lineHeight: 1.5 }}>
            <b style={{ color: '#0B1E4A' }}>ডেমো মোড:</b> কোনো আসল ডাটাবেজ নেই — যেকোনো ইমেইল ও পাসওয়ার্ড দিয়ে লগইন করুন। সব তথ্য নমুনা, পরিবর্তন সংরক্ষিত হবে না।
            <button
              type="button"
              onClick={fillDemo}
              style={{ display: 'block', marginTop: 8, border: 0, background: 'transparent', color: '#0B1E4A', fontWeight: 700, textDecoration: 'underline', cursor: 'pointer', padding: 0, fontSize: 13 }}
            >
              ডেমো তথ্য দিয়ে পূরণ করুন
            </button>
          </div>
        )}
        <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 14, fontWeight: 600, color: '#0B1E4A' }}>
          Email
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={{ minHeight: 44, padding: '0 12px', border: '1.5px solid #D9D2BE', borderRadius: 10, font: '500 15px inherit' }}
          />
        </label>
        <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 14, fontWeight: 600, color: '#0B1E4A' }}>
          Password
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            style={{ minHeight: 44, padding: '0 12px', border: '1.5px solid #D9D2BE', borderRadius: 10, font: '500 15px inherit' }}
          />
        </label>
        {error && <div style={{ color: '#B3261E', fontSize: 14, fontWeight: 600 }}>{error}</div>}
        <button
          type="submit"
          disabled={submitting}
          style={{ minHeight: 48, borderRadius: 12, border: 0, background: '#D9A520', color: '#0B1E4A', fontWeight: 700, fontSize: 16, cursor: submitting ? 'default' : 'pointer', opacity: submitting ? 0.7 : 1 }}
        >
          {submitting ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
    </div>
  )
}

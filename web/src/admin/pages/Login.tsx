import { useState, type FormEvent } from 'react'
import { useAdminAuth } from '@/admin/AdminAuthContext'

export default function Login() {
  const { login } = useAdminAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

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

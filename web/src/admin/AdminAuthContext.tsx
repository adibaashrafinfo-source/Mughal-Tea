import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { adminLogin, adminLogout, adminMe, setCsrfToken, type AdminUser } from '@/admin/api'

interface AdminAuthValue {
  admin: AdminUser | null
  loading: boolean
  login: (email: string, password: string) => Promise<void>
  logout: () => Promise<void>
}

const AdminAuthContext = createContext<AdminAuthValue | null>(null)

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const [admin, setAdmin] = useState<AdminUser | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    adminMe()
      .then((res) => {
        setAdmin(res.admin)
        if (res.csrfToken) setCsrfToken(res.csrfToken)
      })
      .catch(() => setAdmin(null))
      .finally(() => setLoading(false))
  }, [])

  const value = useMemo<AdminAuthValue>(
    () => ({
      admin,
      loading,
      login: async (email, password) => {
        const res = await adminLogin(email, password)
        setCsrfToken(res.csrfToken)
        setAdmin(res.admin)
      },
      logout: async () => {
        await adminLogout()
        setCsrfToken(null)
        setAdmin(null)
      },
    }),
    [admin, loading],
  )

  return <AdminAuthContext.Provider value={value}>{children}</AdminAuthContext.Provider>
}

export function useAdminAuth(): AdminAuthValue {
  const ctx = useContext(AdminAuthContext)
  if (!ctx) throw new Error('useAdminAuth must be used within AdminAuthProvider')
  return ctx
}

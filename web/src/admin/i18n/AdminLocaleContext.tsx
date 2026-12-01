import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { dict } from './dict'

export type AdminLocale = 'bn' | 'en'

const STORAGE_KEY = 'mt_admin_locale_v1'

interface AdminLocaleValue {
  locale: AdminLocale
  setLocale: (l: AdminLocale) => void
  t: (key: keyof typeof dict) => string
  fmt: (n: number) => string
}

const AdminLocaleContext = createContext<AdminLocaleValue | null>(null)

const BN_DIGITS = '০১২৩৪৫৬৭৮৯'
export function bnDigits(s: string | number): string {
  return String(s).replace(/\d/g, (d) => BN_DIGITS[Number(d)])
}

export function formatAdminNumber(n: number, locale: AdminLocale): string {
  const formatted = Math.round(n).toLocaleString('en-US')
  return locale === 'bn' ? bnDigits(formatted) : formatted
}

export function AdminLocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<AdminLocale>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      return stored === 'en' ? 'en' : 'bn'
    } catch {
      return 'bn'
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, locale)
    } catch {
      /* ignore (private mode / storage disabled) */
    }
  }, [locale])

  const value = useMemo<AdminLocaleValue>(
    () => ({
      locale,
      setLocale: setLocaleState,
      t: (key) => dict[key]?.[locale] ?? String(key),
      fmt: (n) => formatAdminNumber(n, locale),
    }),
    [locale],
  )

  return <AdminLocaleContext.Provider value={value}>{children}</AdminLocaleContext.Provider>
}

export function useAdminLocale(): AdminLocaleValue {
  const ctx = useContext(AdminLocaleContext)
  if (!ctx) throw new Error('useAdminLocale must be used within AdminLocaleProvider')
  return ctx
}

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { content } from '@/lib/content'
import type { Locale, Localized } from '@/i18n/types'

const STORAGE_KEY = 'mt_locale_v1'

function readInitialLocale(): Locale {
  if (typeof window === 'undefined') return 'bn'
  const url = new URL(window.location.href)
  const fromUrl = url.searchParams.get('lang')
  if (fromUrl === 'bn' || fromUrl === 'en') return fromUrl
  const fromStorage = window.localStorage.getItem(STORAGE_KEY)
  if (fromStorage === 'bn' || fromStorage === 'en') return fromStorage
  return content.i18n.defaultLocale === 'en' ? 'en' : 'bn'
}

interface LocaleContextValue {
  locale: Locale
  setLocale: (locale: Locale) => void
  toggleLocale: () => void
  t: (value: Localized, vars?: Record<string, string | number>) => string
}

const LocaleContext = createContext<LocaleContextValue | null>(null)

function interpolate(template: string, vars?: Record<string, string | number>): string {
  if (!vars) return template
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in vars ? String(vars[key]) : match,
  )
}

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(readInitialLocale)

  useEffect(() => {
    document.documentElement.lang = locale
    window.localStorage.setItem(STORAGE_KEY, locale)
    const url = new URL(window.location.href)
    url.searchParams.set('lang', locale)
    window.history.replaceState(null, '', url.toString())
  }, [locale])

  const setLocale = useCallback((next: Locale) => setLocaleState(next), [])
  const toggleLocale = useCallback(
    () => setLocaleState((prev) => (prev === 'bn' ? 'en' : 'bn')),
    [],
  )

  const t = useCallback(
    (value: Localized, vars?: Record<string, string | number>) =>
      interpolate(value[locale], vars),
    [locale],
  )

  const value = useMemo<LocaleContextValue>(
    () => ({ locale, setLocale, toggleLocale, t }),
    [locale, setLocale, toggleLocale, t],
  )

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>
}

export function useLocale(): LocaleContextValue {
  const ctx = useContext(LocaleContext)
  if (!ctx) throw new Error('useLocale must be used within LocaleProvider')
  return ctx
}

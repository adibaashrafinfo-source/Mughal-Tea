import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'

interface CheckoutModalContextValue {
  isOpen: boolean
  openCheckout: () => void
  closeCheckout: () => void
}

const CheckoutModalContext = createContext<CheckoutModalContextValue | null>(null)

export function CheckoutModalProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false)
  const openCheckout = useCallback(() => setIsOpen(true), [])
  const closeCheckout = useCallback(() => setIsOpen(false), [])
  const value = useMemo(() => ({ isOpen, openCheckout, closeCheckout }), [isOpen, openCheckout, closeCheckout])

  return <CheckoutModalContext.Provider value={value}>{children}</CheckoutModalContext.Provider>
}

export function useCheckoutModal() {
  const ctx = useContext(CheckoutModalContext)
  if (!ctx) throw new Error('useCheckoutModal must be used within CheckoutModalProvider')
  return ctx
}

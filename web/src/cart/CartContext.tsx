import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useState,
  type ReactNode,
} from 'react'
import { type CartLine, type PackSize, lineKey } from '@/cart/types'

const STORAGE_KEY = 'mt_cart_v1'

type Action =
  | { type: 'ADD'; productId: string; sizeGrams: PackSize; qty: number }
  | { type: 'SET_QTY'; productId: string; sizeGrams: PackSize; qty: number }
  | { type: 'REMOVE'; productId: string; sizeGrams: PackSize }
  | { type: 'CLEAR' }

function reducer(state: CartLine[], action: Action): CartLine[] {
  switch (action.type) {
    case 'ADD': {
      const existing = state.find((l) => l.productId === action.productId && l.sizeGrams === action.sizeGrams)
      if (existing) {
        return state.map((l) =>
          l.productId === action.productId && l.sizeGrams === action.sizeGrams ? { ...l, qty: l.qty + action.qty } : l,
        )
      }
      return [...state, { productId: action.productId, sizeGrams: action.sizeGrams, qty: action.qty }]
    }
    case 'SET_QTY': {
      if (action.qty <= 0) {
        return state.filter((l) => !(l.productId === action.productId && l.sizeGrams === action.sizeGrams))
      }
      return state.map((l) =>
        l.productId === action.productId && l.sizeGrams === action.sizeGrams ? { ...l, qty: action.qty } : l,
      )
    }
    case 'REMOVE':
      return state.filter((l) => !(l.productId === action.productId && l.sizeGrams === action.sizeGrams))
    case 'CLEAR':
      return []
    default:
      return state
  }
}

function readInitialCart(): CartLine[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter(
      (l): l is CartLine =>
        typeof l === 'object' &&
        l !== null &&
        typeof (l as CartLine).productId === 'string' &&
        [100, 200, 500].includes((l as CartLine).sizeGrams) &&
        typeof (l as CartLine).qty === 'number' &&
        (l as CartLine).qty > 0,
    )
  } catch {
    return []
  }
}

export interface CartToast {
  key: number
  label: string
}

interface CartContextValue {
  lines: CartLine[]
  totalCount: number
  toast: CartToast | null
  addItem: (productId: string, sizeGrams: PackSize, qty: number, label?: string) => void
  setQty: (productId: string, sizeGrams: PackSize, qty: number) => void
  removeItem: (productId: string, sizeGrams: PackSize) => void
  clear: () => void
  dismissToast: () => void
}

const CartContext = createContext<CartContextValue | null>(null)

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, dispatch] = useReducer(reducer, undefined, readInitialCart)
  const [toast, setToast] = useState<CartToast | null>(null)

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines))
    } catch {
      // storage unavailable (private mode, quota) — cart stays in-memory for this session
    }
  }, [lines])

  const dismissToast = useCallback(() => setToast(null), [])

  const value = useMemo<CartContextValue>(
    () => ({
      lines,
      totalCount: lines.reduce((sum, l) => sum + l.qty, 0),
      toast,
      addItem: (productId, sizeGrams, qty, label) => {
        dispatch({ type: 'ADD', productId, sizeGrams, qty })
        if (label) setToast({ key: Date.now(), label })
      },
      setQty: (productId, sizeGrams, qty) => dispatch({ type: 'SET_QTY', productId, sizeGrams, qty }),
      removeItem: (productId, sizeGrams) => dispatch({ type: 'REMOVE', productId, sizeGrams }),
      clear: () => dispatch({ type: 'CLEAR' }),
      dismissToast,
    }),
    [lines, toast, dismissToast],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used within CartProvider')
  return ctx
}

export { lineKey }

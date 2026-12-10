import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { PRODUCTS, type Product } from '../config/products'

/* Línea del carrito tal como se persiste en localStorage */
export interface CartItem {
  id: string
  size: number
  qty: number
}

/* Línea enriquecida con los datos del producto, para renderizar */
export interface CartRow extends CartItem {
  product: Product
}

/* API que expone el contexto del carrito */
export interface CartApi {
  isOpen: boolean
  openCart: () => void
  closeCart: () => void
  addItem: (id: string, size: number) => void
  incOne: (id: string, size: number) => void
  decOne: (id: string, size: number) => void
  removeItem: (id: string, size: number) => void
  rows: CartRow[]
  count: number
  subtotal: number
  clear: () => void
}

interface CartProviderProps {
  children: ReactNode
}

const CartContext = createContext<CartApi | null>(null)
const STORAGE_KEY = 'volta-cart-v1'

const byId = (id: string): Product | undefined => PRODUCTS.find((p) => p.id === id)

function loadInitial(): CartItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    /* Lo guardado puede venir corrupto: se castea y se filtra igual que antes */
    const stored = JSON.parse(raw) as CartItem[]
    return stored.filter((it) => it && byId(it.id) && it.size && it.qty > 0)
  } catch {
    return []
  }
}

export function CartProvider({ children }: CartProviderProps) {
  const [items, setItems] = useState<CartItem[]>(loadInitial) // [{id, size, qty}]
  const [isOpen, setOpen] = useState(false)

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(items)) } catch {}
  }, [items])

  const api = useMemo<CartApi>(() => {
    const setQty = (id: string, size: number, qty: number) =>
      setItems((prev) => {
        const row = prev.find((it) => it.id === id && it.size === size)
        if (!row) return qty > 0 ? [...prev, { id, size, qty }] : prev
        const merged = prev.map((it) =>
          it.id === id && it.size === size ? { ...it, qty: it.qty + qty } : it,
        ).filter((it) => it.qty > 0)
        return merged
      })

    return {
      isOpen,
      openCart: () => setOpen(true),
      closeCart: () => setOpen(false),
      /* Add one unit; repeated adds of the same id+size accumulate qty */
      addItem: (id, size) => setQty(id, size, 1),
      incOne: (id, size) => setQty(id, size, 1),
      decOne: (id, size) =>
        setItems((prev) =>
          prev.map((it) =>
            it.id === id && it.size === size ? { ...it, qty: it.qty - 1 } : it,
          ).filter((it) => it.qty > 0),
        ),
      removeItem: (id, size) =>
        setItems((prev) => prev.filter((it) => !(it.id === id && it.size === size))),
      /* Rows enriched with product data for rendering */
      rows: items.map((it) => ({ ...it, product: byId(it.id)! })),
      count: items.reduce((n, it) => n + it.qty, 0),
      subtotal: items.reduce((n, it) => n + byId(it.id).price * it.qty, 0),
      clear: () => setItems([]),
    }
  }, [items, isOpen])

  return <CartContext.Provider value={api}>{children}</CartContext.Provider>
}

export function useCart(): CartApi {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used inside <CartProvider>')
  return ctx
}

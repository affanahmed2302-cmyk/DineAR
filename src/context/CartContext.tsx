import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { CartItem, MenuItem } from '../types'

interface CartContextValue {
  items: CartItem[]
  addItem: (item: MenuItem, qty?: number) => void
  removeItem: (id: string) => void
  updateQuantity: (id: string, quantity: number) => void
  clearCart: () => void
  total: number
  itemCount: number
}

const CartContext = createContext<CartContextValue | null>(null)

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([])

  const addItem = (menuItem: MenuItem, qty = 1) => {
    setItems((prev) => {
      const existing = prev.find((c) => c.menuItem.id === menuItem.id)
      if (existing) {
        return prev.map((c) =>
          c.menuItem.id === menuItem.id
            ? { ...c, quantity: c.quantity + qty }
            : c
        )
      }
      return [...prev, { menuItem, quantity: qty }]
    })
  }

  const removeItem = (id: string) => {
    setItems((prev) => prev.filter((c) => c.menuItem.id !== id))
  }

  const updateQuantity = (id: string, quantity: number) => {
    if (quantity <= 0) {
      removeItem(id)
      return
    }
    setItems((prev) =>
      prev.map((c) => (c.menuItem.id === id ? { ...c, quantity } : c))
    )
  }

  const clearCart = () => setItems([])

  const total = useMemo(
    () => items.reduce((sum, c) => sum + c.menuItem.price * c.quantity, 0),
    [items]
  )

  const itemCount = useMemo(
    () => items.reduce((sum, c) => sum + c.quantity, 0),
    [items]
  )

  const value: CartContextValue = {
    items,
    addItem,
    removeItem,
    updateQuantity,
    clearCart,
    total,
    itemCount,
  }

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used within CartProvider')
  return ctx
}

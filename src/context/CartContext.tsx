import { createContext, useContext, useState, type ReactNode } from 'react'
import type { CartLine, MenuItem } from '../types'

type Cart = {
  lines: CartLine[]
  restaurantId?: string
  total: number
  change: (item: MenuItem, delta: number) => string | undefined
  clear: () => void
}
const Ctx = createContext<Cart | null>(null)
export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([])
  const [restaurantId, setRestaurantId] = useState<string>()
  const change = (item: MenuItem, delta: number) => {
    if (delta > 0 && restaurantId && restaurantId !== item.restaurantId) {
      return 'Place or clear your current cart before adding items from another restaurant.'
    }
    const qty = (lines.find(line => line.item.id === item.id)?.qty ?? 0) + delta
    const rest = lines.filter(line => line.item.id !== item.id)
    const updated = qty > 0 ? [...rest, { item, qty }] : rest
    setLines(updated)
    setRestaurantId(updated.length ? restaurantId ?? item.restaurantId : undefined)
    return undefined
  }
  const total = lines.reduce((sum, l) => sum + l.item.price * l.qty, 0)
  const clear = () => { setLines([]); setRestaurantId(undefined) }
  return <Ctx.Provider value={{ lines, restaurantId, total, change, clear }}>{children}</Ctx.Provider>
}
export const useCart = () => useContext(Ctx)!

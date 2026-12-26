import { createContext, useContext, useState, type ReactNode } from 'react'
import type { CartLine, MenuItem } from '../types'

type Cart = { lines: CartLine[]; total: number; change: (item: MenuItem, delta: number) => void; clear: () => void }
const Ctx = createContext<Cart | null>(null)
export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([])
  const change = (item: MenuItem, delta: number) => setLines(prev => {
    const qty = (prev.find(l => l.item.id === item.id)?.qty ?? 0) + delta
    const rest = prev.filter(l => l.item.id !== item.id)
    return qty > 0 ? [...rest, { item, qty }] : rest
  })
  const total = lines.reduce((sum, l) => sum + l.item.price * l.qty, 0)
  return <Ctx.Provider value={{ lines, total, change, clear: () => setLines([]) }}>{children}</Ctx.Provider>
}
export const useCart = () => useContext(Ctx)!

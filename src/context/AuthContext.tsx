import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { authService } from '../services/authService'
import type { Credentials, User } from '../types'

const Ctx = createContext<{ user: User | null; login: (c: Credentials) => Promise<User>; logout: () => void } | null>(null)
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState(authService.current)
  const logout = () => { authService.logout(); setUser(null) }
  const login = async (c: Credentials) => { const u = await authService.login(c); setUser(u); return u }
  useEffect(() => {
    window.addEventListener('auth:expired', logout)
    return () => window.removeEventListener('auth:expired', logout)
  }, [])
  return <Ctx.Provider value={{ user, login, logout }}>{children}</Ctx.Provider>
}
export const useAuth = () => useContext(Ctx)!

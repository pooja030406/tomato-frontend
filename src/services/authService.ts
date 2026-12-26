import type { Credentials, Registration, Role, User } from '../types'
import { call, TOKEN_KEY } from './api'

/** Assumes a `{ token }` response and a JWT `role`/`roles` claim. The backend must still enforce authorization. */
export function readUser(token: string | null): User | null {
  try {
    const part = token!.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    const c = JSON.parse(atob(part.padEnd(Math.ceil(part.length / 4) * 4, '=')))
    if (c.exp && c.exp * 1000 < Date.now()) return null
    const role = String(c.role ?? c.roles?.[0] ?? c.authorities?.[0] ?? '').replace('ROLE_', '') as Role
    return ['CUSTOMER', 'RESTAURANT', 'RIDER', 'ADMIN'].includes(role) ? { name: c.name ?? c.sub ?? 'Account', role } : null
  } catch { return null }
}
export const authService = {
  async login(body: Credentials) {
    const { token } = await call<{ token: string }>('login', 'POST', body)
    const user = readUser(token)
    if (!user) throw new Error('The server returned an invalid or unsupported token.')
    sessionStorage.setItem(TOKEN_KEY, token)
    return user
  },
  register: (body: Registration) => call('register', 'POST', body),
  logout: () => sessionStorage.removeItem(TOKEN_KEY),
  current: () => readUser(sessionStorage.getItem(TOKEN_KEY)),
}

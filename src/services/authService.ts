import type { AuthResponse, Credentials, Registration, Role, User } from '../types'
import { call, TOKEN_KEY, USER_KEY } from './api'

const roles: Role[] = ['CUSTOMER', 'RESTAURANT', 'RIDER', 'ADMIN']

function saveSession(response: AuthResponse, email: string): User {
  if (!response.id || !response.token || !roles.includes(response.role)) {
    throw new Error('The server returned an invalid authentication response.')
  }
  const user = { id: response.id, role: response.role, name: email }
  sessionStorage.setItem(TOKEN_KEY, response.token)
  sessionStorage.setItem(USER_KEY, JSON.stringify(user))
  return user
}

function current(): User | null {
  const token = sessionStorage.getItem(TOKEN_KEY)
  if (!token) return null
  try {
    const encoded = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    const claims = JSON.parse(atob(encoded.padEnd(Math.ceil(encoded.length / 4) * 4, '=')))
    if (claims.exp && claims.exp * 1000 <= Date.now()) return null
    const stored = JSON.parse(sessionStorage.getItem(USER_KEY) ?? 'null') as User | null
    const role = String(claims.role ?? '') as Role
    if (!roles.includes(role) || typeof claims.sub !== 'string') return null
    if (stored && stored.id === claims.sub && stored.role === role) return stored
    return { id: claims.sub, role, name: claims.sub }
  } catch {
    return null
  }
}

export const authService = {
  async login(body: Credentials) {
    const response = await call<AuthResponse>('login', 'POST', body)
    return saveSession(response, body.email)
  },
  async register(body: Registration) {
    const response = await call<AuthResponse>('register', 'POST', body)
    return saveSession(response, body.email)
  },
  logout: () => {
    sessionStorage.removeItem(TOKEN_KEY)
    sessionStorage.removeItem(USER_KEY)
  },
  current,
}

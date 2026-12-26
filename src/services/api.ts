import axios, { type Method } from 'axios'
import { endpoints, type EndpointKey } from './endpoints'

export const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080'
export const TOKEN_KEY = 'tomato.token'
export const api = axios.create({ baseURL: BASE_URL, timeout: 15000 })

api.interceptors.request.use(config => {
  const token = sessionStorage.getItem(TOKEN_KEY)
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})
api.interceptors.response.use(r => r, error => {
  if (error.response?.status === 401 && sessionStorage.getItem(TOKEN_KEY)) window.dispatchEvent(new Event('auth:expired'))
  return Promise.reject(error)
})

export class PendingError extends Error {
  constructor(key: string) { super(`Pending backend integration: "${key}" endpoint is not configured.`) }
}
export function urlFor(key: EndpointKey, id?: string | number) {
  const path = endpoints[key]
  if (!path) throw new PendingError(key)
  return path.replace(':id', encodeURIComponent(String(id ?? '')))
}
export async function call<T = unknown>(key: EndpointKey, method: Method = 'GET', data?: unknown, id?: string | number): Promise<T> {
  return (await api.request<T>({ url: urlFor(key, id), method, data })).data
}
export const errorText = (e: unknown) =>
  axios.isAxiosError(e) ? e.response?.data?.message ?? e.message : e instanceof Error ? e.message : 'Something went wrong'

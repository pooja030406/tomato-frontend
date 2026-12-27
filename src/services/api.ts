import axios, { type AxiosRequestConfig, type Method } from 'axios'
import { endpoints, type EndpointKey, type EndpointParams } from './endpoints'

export const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? ''
export const TOKEN_KEY = 'tomato.token'
export const USER_KEY = 'tomato.user'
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

export function urlFor(key: EndpointKey, params: EndpointParams = {}) {
  return endpoints[key].replace(/:([A-Za-z]\w*)/g, (placeholder, name: string) => {
    const value = params[name]
    if (value === undefined) throw new Error(`Missing "${name}" path parameter for ${key}.`)
    return encodeURIComponent(String(value))
  })
}
export async function call<T = unknown>(
  key: EndpointKey,
  method: Method = 'GET',
  data?: unknown,
  params: EndpointParams = {},
  config: AxiosRequestConfig = {},
): Promise<T> {
  return (await api.request<T>({ ...config, url: urlFor(key, params), method, data })).data
}
export const errorText = (e: unknown) =>
  axios.isAxiosError(e)
    ? e.response?.data?.message ?? e.message
    : e instanceof Error ? e.message : 'Something went wrong'

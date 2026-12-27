export type Role = 'CUSTOMER' | 'RESTAURANT' | 'RIDER' | 'ADMIN'
export interface User { id: string; name: string; role: Role }
export interface Credentials { email: string; password: string }
export interface Registration extends Credentials {
  name?: string
  role: Exclude<Role, 'ADMIN'>
  lat?: number
  lng?: number
}
export interface AuthResponse { id: string; role: Role; token: string }
export type Entity = { id: string; name?: string; status?: string; [key: string]: unknown }
export interface Restaurant extends Entity { name: string; lat: number; lng: number }
export interface MenuItem extends Entity {
  name: string
  restaurantId: string
  price: number
  available: boolean
}
export interface Order extends Entity {
  status: string
  total: number
  payment_status: string
  restaurant_id: string
  assigned_rider_id: string | null
  created_at: string
}
export type PaymentStatus = 'PENDING' | 'SUCCEEDED' | 'FAILED'
export interface PaymentAttempt {
  order_id: string
  payment_reference: string
  status: PaymentStatus
  amount: number
  created_at: string
}
export interface PaymentOverview {
  order_id: string
  payment_status: Exclude<PaymentStatus, 'FAILED'>
  attempts: PaymentAttempt[]
}
export interface Offer extends Entity { offer_id: string; order_id: string }
export interface CartLine { item: MenuItem; qty: number }
export interface Tracking {
  orderId: string
  status: string
  riderLocation: { lat: number; lng: number } | null
  etaMinutes: number | null
}
export const ORDER_STEPS = ['PLACED', 'ACCEPTED', 'READY', 'PICKED_UP', 'DELIVERED'] as const

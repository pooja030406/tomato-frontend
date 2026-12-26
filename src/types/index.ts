export type Role = 'CUSTOMER' | 'RESTAURANT' | 'RIDER' | 'ADMIN'
export interface User { name: string; role: Role }
export interface Credentials { email: string; password: string }
export interface Registration extends Credentials { name: string; role: Role }
/** Assumed shapes: align with the backend DTOs. */
export interface Entity { id: string | number; name?: string; status?: string; [key: string]: unknown }
export interface MenuItem extends Entity { price: number }
export interface CartLine { item: MenuItem; qty: number }
export interface Tracking { status?: string; riderName?: string; riderPhone?: string; etaMinutes?: number; latitude?: number; longitude?: number }
export const ORDER_STEPS = ['PLACED', 'ACCEPTED', 'PREPARING', 'READY', 'PICKED_UP', 'DELIVERED'] as const

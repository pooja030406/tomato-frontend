import type { Entity } from '../types'
import { call } from './api'
export const orderService = {
  place: (body: { items: { menuItemId: string | number; quantity: number }[]; address: string }) => call<Entity>('placeOrder', 'POST', body),
  mine: () => call<Entity[]>('myOrders'),
  adminStats: () => call<Record<string, number>>('adminStats'),
  adminList: (key: 'adminOrders' | 'adminRiders' | 'adminRestaurants' | 'adminDispatch') => call<Entity[]>(key),
}

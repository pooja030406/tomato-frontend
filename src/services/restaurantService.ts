import type { Entity, MenuItem } from '../types'
import { call } from './api'
type Id = string | number
export const restaurantService = {
  list: () => call<Entity[]>('restaurants'),
  menu: (restaurantId?: Id) => call<MenuItem[]>('menu', 'GET', undefined, restaurantId),
  addItem: (body: { name: string; price: number }) => call('menuCreate', 'POST', body),
  removeItem: (id: Id) => call('menuDelete', 'DELETE', undefined, id),
  orders: () => call<Entity[]>('restaurantOrders'),
  history: () => call<Entity[]>('restaurantHistory'),
  setStatus: (id: Id, status: string) => call('restaurantStatus', 'PATCH', { status }, id),
}

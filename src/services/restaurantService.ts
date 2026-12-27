import type { MenuItem, Order, Restaurant } from '../types'
import { call } from './api'

export const restaurantService = {
  list: () => call<Restaurant[]>('restaurants'),
  get: (restaurantId: string) => call<Restaurant>('restaurant', 'GET', undefined, { restaurantId }),
  menu: (restaurantId: string) => call<MenuItem[]>('menu', 'GET', undefined, { restaurantId }),
  addItem: (restaurantId: string, body: { name: string; price: number; available: boolean }) =>
    call<MenuItem>('menu', 'POST', body, { restaurantId }),
  updateItem: (restaurantId: string, itemId: string, body: { name: string; price: number; available: boolean }) =>
    call<MenuItem>('menuItem', 'PUT', body, { restaurantId, itemId }),
  updateProfile: (restaurantId: string, body: { name: string; lat: number; lng: number }) =>
    call<Restaurant>('restaurant', 'PUT', body, { restaurantId }),
  orders: (restaurantId: string) =>
    call<Order[]>('restaurantOrders', 'GET', undefined, { restaurantId }),
}

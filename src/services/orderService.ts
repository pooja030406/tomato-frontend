import type { Order, PaymentAttempt, PaymentOverview, Restaurant } from '../types'
import { call } from './api'
import { restaurantService } from './restaurantService'

export interface CreateOrder {
  restaurantId: string
  items: { menuItemId: string; quantity: number }[]
  deliveryLocation?: { lat: number; lng: number }
}

export const orderService = {
  place: (body: CreateOrder, idempotencyKey: string) =>
    call<Order>('placeOrder', 'POST', body, {}, { headers: { 'Idempotency-Key': idempotencyKey } }),
  myOrders: () => call<Order[]>('myOrders'),
  get: (orderId: string) => call<Order>('order', 'GET', undefined, { orderId }),
  startPayment: (orderId: string) =>
    call<PaymentAttempt>('orderPayments', 'POST', undefined, { orderId }),
  paymentDetails: (orderId: string) =>
    call<PaymentOverview>('orderPayments', 'GET', undefined, { orderId }),
  setStatus: (orderId: string, status: string) =>
    call<Order>('orderStatus', 'POST', { status }, { orderId }),
  adminOrders: async () => {
    const restaurants = await call<Restaurant[]>('restaurants')
    const orders = await Promise.all(restaurants.map(restaurant => restaurantService.orders(restaurant.id)))
    return orders.flat()
  },
}

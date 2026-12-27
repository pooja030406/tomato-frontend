import type { Offer, Order } from '../types'
import { call } from './api'

const activeKey = (riderId: string) => `tomato.rider.active.${riderId}`

function rememberAccepted(riderId: string, orderId: string) {
  const key = activeKey(riderId)
  const ids = JSON.parse(sessionStorage.getItem(key) ?? '[]') as string[]
  if (!ids.includes(orderId)) sessionStorage.setItem(key, JSON.stringify([...ids, orderId]))
}

export const riderService = {
  async offers(riderId: string) {
    const result = await call<{ offers: { offer_id: string; order_id: string }[] }>(
      'offers', 'GET', undefined, { riderId },
    )
    return result.offers.map(offer => ({
      id: offer.offer_id,
      offer_id: offer.offer_id,
      order_id: offer.order_id,
      name: `Order #${offer.order_id}`,
    } satisfies Offer))
  },
  async respond(riderId: string, offer: Offer, accept: boolean) {
    await call(accept ? 'acceptOffer' : 'rejectOffer', 'POST', undefined, {
      riderId,
      offerId: offer.offer_id,
    })
    if (accept) rememberAccepted(riderId, offer.order_id)
  },
  async deliveries(riderId: string) {
    const ids = JSON.parse(sessionStorage.getItem(activeKey(riderId)) ?? '[]') as string[]
    const orders = await Promise.all(ids.map(orderId => call<Order>('order', 'GET', undefined, { orderId })))
    return orders.filter(order => order.status === 'READY' || order.status === 'PICKED_UP')
  },
  setStatus: (orderId: string, status: string) =>
    call<Order>('orderStatus', 'POST', { status }, { orderId }),
  sendLocation: (riderId: string, lat: number, lng: number) =>
    call<{ status: string }>('riderLocation', 'POST', { lat, lng }, { riderId }),
}

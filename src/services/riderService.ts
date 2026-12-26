import type { Entity } from '../types'
import { call } from './api'
type Id = string | number
export const riderService = {
  offers: () => call<Entity[]>('offers'),
  respond: (id: Id, accept: boolean) => call(accept ? 'acceptOffer' : 'rejectOffer', 'POST', undefined, id),
  deliveries: () => call<Entity[]>('deliveries'),
  setStatus: (id: Id, status: string) => call('deliveryStatus', 'PATCH', { status }, id),
  sendLocation: (latitude: number, longitude: number) => call('riderLocation', 'POST', { latitude, longitude }),
}

import { useState } from 'react'
import { Action, DataList } from '../components/ui'
import { useAuth } from '../context/AuthContext'
import { orderService } from '../services/orderService'
import { restaurantService as api } from '../services/restaurantService'
import type { Order } from '../types'

function OrderActions({ order, refresh }: { order: Order; refresh: () => void }) {
  const canCancel = ['PLACED', 'ACCEPTED', 'READY'].includes(order.status)
  return <div className="flex flex-wrap gap-2">
    {order.status === 'PLACED' && (order.payment_status === 'SUCCEEDED'
      ? <Action run={() => orderService.setStatus(order.id, 'ACCEPTED')} done={refresh}>Accept</Action>
      : <p className="text-sm text-muted">Cannot accept yet: payment has not been confirmed.</p>)}
    {order.status === 'ACCEPTED' && <Action run={() => orderService.setStatus(order.id, 'READY')} done={refresh}>Mark ready</Action>}
    {canCancel && <Action alt run={() => orderService.setStatus(order.id, 'CANCELLED')} done={refresh}>Reject / cancel</Action>}
  </div>
}

export function Incoming() {
  const { user } = useAuth()
  const restaurantId = user?.id ?? ''
  return <DataList title="Restaurant orders" load={() => api.orders(restaurantId)} empty="No orders for this restaurant."
    actions={(order, reload) => <OrderActions order={order} refresh={reload} />} />
}

export function MenuManager() {
  const { user } = useAuth()
  const restaurantId = user?.id ?? ''
  const [name, setName] = useState('')
  const [price, setPrice] = useState('')
  const [version, setVersion] = useState(0)
  const add = async () => {
    if (!name.trim() || !(Number(price) > 0)) throw new Error('Enter a dish name and a price above 0.')
    await api.addItem(restaurantId, { name: name.trim(), price: Number(price), available: true })
    setName('')
    setPrice('')
    setVersion(value => value + 1)
  }
  return <>
    <div className="card flex flex-col gap-2 sm:flex-row">
      <input className="input" placeholder="Dish name" value={name} onChange={event => setName(event.target.value)} />
      <input className="input sm:w-32" type="number" min="0.01" step="0.01" placeholder="Price ₹" value={price} onChange={event => setPrice(event.target.value)} />
      <Action run={add}>Add dish</Action>
    </div>
    <DataList key={version} title="Menu" load={() => api.menu(restaurantId)} empty="Add your first dish."
      actions={(item, reload) => <Action alt run={() => api.updateItem(restaurantId, item.id, {
        name: item.name, price: item.price, available: !item.available,
      })} done={reload}>{item.available ? 'Mark unavailable' : 'Mark available'}</Action>} />
  </>
}

export const History = () => {
  const { user } = useAuth()
  return <DataList title="Order history" load={() => api.orders(user?.id ?? '')} empty="No order history." />
}

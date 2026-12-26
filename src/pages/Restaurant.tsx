import { useState } from 'react'
import { Action, DataList } from '../components/ui'
import { restaurantService as api } from '../services/restaurantService'

export const Incoming = () => <DataList title="Incoming orders" load={api.orders} empty="No incoming orders."
  actions={(o, reload) => [['ACCEPTED', 'Accept'], ['PREPARING', 'Start preparing'], ['READY', 'Mark ready']].map(([status, label]) => (
    <Action key={status} alt={status !== 'ACCEPTED'} run={() => api.setStatus(o.id, status)} done={reload}>{label}</Action>
  ))} />

export function MenuManager() {
  const [name, setName] = useState('')
  const [price, setPrice] = useState('')
  const [version, setVersion] = useState(0)
  const add = async () => {
    if (!name.trim() || !(Number(price) > 0)) throw new Error('Enter a dish name and a price above 0.')
    await api.addItem({ name: name.trim(), price: Number(price) })
    setName(''); setPrice(''); setVersion(v => v + 1)
  }
  return <>
    <div className="card flex flex-col gap-2 sm:flex-row">
      <input className="input" placeholder="Dish name" value={name} onChange={e => setName(e.target.value)} />
      <input className="input sm:w-32" type="number" min="1" placeholder="Price ₹" value={price} onChange={e => setPrice(e.target.value)} />
      <Action run={add}>Add dish</Action>
    </div>
    <DataList key={version} title="Menu" load={() => api.menu()} empty="Add your first dish."
      actions={(i, reload) => <Action alt run={() => api.removeItem(i.id)} done={reload}>Remove dish</Action>} />
  </>
}
export const History = () => <DataList title="Order history" load={api.history} empty="No past orders." />

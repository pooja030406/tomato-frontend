import { Check, Minus, Phone, Plus } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { Action, DataList, State } from '../components/ui'
import { useCart } from '../context/CartContext'
import { orderService } from '../services/orderService'
import { restaurantService } from '../services/restaurantService'
import { subscribeTracking } from '../services/trackingService'
import { ORDER_STEPS, type Tracking } from '../types'

export const Restaurants = () => <DataList title="Restaurants" load={restaurantService.list} empty="No restaurants found."
  actions={r => <Link className="btn" to={`/customer/restaurants/${r.id}`}>View menu</Link>} />

export function Menu() {
  const { id } = useParams()
  const { change, lines } = useCart()
  return <DataList title="Menu" load={() => restaurantService.menu(id)} empty="This menu has no items."
    actions={item => <><button className="btn" onClick={() => change(item, 1)}><Plus size={16} />Add to cart</button><span className="self-center text-muted">{lines.find(l => l.item.id === item.id)?.qty}</span></>} />
}
export function Cart() {
  const { lines, total, change, clear } = useCart()
  const [address, setAddress] = useState<string>(useLocation().state?.address ?? '')
  const [placed, setPlaced] = useState(false)
  if (!lines.length) return <State empty={placed ? 'Order placed. Find it under Orders.' : 'Your cart is empty. Add dishes from a restaurant menu.'} />
  const place = async () => {
    if (address.trim().length < 5) throw new Error('Enter a delivery address.')
    await orderService.place({ address, items: lines.map(l => ({ menuItemId: l.item.id, quantity: l.qty })) })
    setPlaced(true); clear()
  }
  return (
    <section className="card mx-auto max-w-xl space-y-4"><h2 className="text-2xl">Checkout</h2>
      {lines.map(({ item, qty }) => (
        <div key={item.id} className="flex items-center gap-3"><span className="flex-1">{item.name}</span>
          <button aria-label="Decrease" className="btn btn-alt p-2" onClick={() => change(item, -1)}><Minus size={14} /></button>{qty}
          <button aria-label="Increase" className="btn btn-alt p-2" onClick={() => change(item, 1)}><Plus size={14} /></button>
          <span className="w-20 text-right">₹{item.price * qty}</span></div>
      ))}
      <p className="flex justify-between border-t border-primary/10 pt-3 font-extrabold"><span>Item total</span><span>₹{total}</span></p>
      <textarea className="input" placeholder="Delivery address" value={address} onChange={e => setAddress(e.target.value)} />
      <p className="text-sm text-muted">Payment integration is pending.</p>
      <Action run={place}>Place order</Action>
    </section>
  )
}
export const Orders = () => <DataList title="Order history" load={orderService.mine} empty="You have no orders yet."
  actions={o => <Link className="btn" to={`/customer/track/${o.id}`}>Track order</Link>} />

export function Track() {
  const { id = '' } = useParams()
  const [t, setT] = useState<Tracking>()
  const [error, setError] = useState<unknown>()
  useEffect(() => subscribeTracking(id, d => { setT(prev => ({ ...prev, ...d })); setError(undefined) }, setError), [id])
  const current = ORDER_STEPS.indexOf(t?.status as (typeof ORDER_STEPS)[number])
  return (
    <section className="space-y-4"><h2 className="text-2xl">Order #{id}</h2>
      {!!error && <State error={error} />}
      <div className="grid gap-4 md:grid-cols-2">
        <ol className="card space-y-4">{ORDER_STEPS.map((s, i) => (
          <li key={s} className={`flex items-center gap-3 ${i <= current ? 'font-semibold' : 'text-muted'}`}>
            <span className={`grid size-7 place-items-center rounded-full ${i <= current ? 'bg-primary text-white' : 'bg-soft'}`}>{i <= current && <Check size={14} />}</span>{s.replace('_', ' ')}</li>
        ))}</ol>
        <div className="card space-y-2"><h3>Rider</h3>
          <p>{t?.riderName ?? 'Not assigned yet'}</p>
          {t?.riderPhone && <a className="btn" href={`tel:${t.riderPhone}`}><Phone size={16} />Call rider</a>}
          <p className="text-4xl font-extrabold text-primary">{t?.etaMinutes != null ? `${t.etaMinutes} min` : 'ETA unavailable'}</p>
          {t?.latitude != null && t.longitude != null && <a className="text-primary underline" target="_blank" rel="noreferrer" href={`https://www.openstreetmap.org/?mlat=${t.latitude}&mlon=${t.longitude}`}>View rider location</a>}
        </div>
      </div>
    </section>
  )
}

import { useState } from 'react'
import { Action, DataList, Spinner, State } from '../components/ui'
import { useAsync } from '../hooks/useAsync'
import { orderService } from '../services/orderService'
import { restaurantService } from '../services/restaurantService'
import type { Order, Restaurant } from '../types'

export function Overview() {
  const { data: orders, error, loading, reload } = useAsync(orderService.adminOrders)
  if (loading) return <><h2 className="text-2xl">Overview</h2><Spinner /></>
  if (error || !orders?.length) return <><h2 className="text-2xl">Overview</h2><State error={error} empty="No orders are available for statistics." retry={reload} /></>
  const stats = [
    ['Orders', orders.length],
    ['Awaiting payment', orders.filter(order => order.payment_status === 'PENDING').length],
    ['Open orders', orders.filter(order => !['DELIVERED', 'CANCELLED'].includes(order.status)).length],
    ['Order value', `₹${orders.reduce((sum, order) => sum + order.total, 0).toFixed(2)}`],
  ]
  return (
    <section className="space-y-4"><h2 className="text-2xl">Overview</h2>
      <p className="text-sm text-muted">Calculated from the backend’s restaurant and order endpoints; there is no dedicated statistics API.</p>
      <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{stats.map(([label, value]) => (
        <div key={label} className="card"><dt className="capitalize text-muted">{label}</dt><dd className="text-3xl font-extrabold text-primary">{value}</dd></div>
      ))}</dl>
    </section>
  )
}

function AdminOrderActions({ order, refresh }: { order: Order; refresh: () => void }) {
  return <div className="flex flex-wrap gap-2">
    {order.status === 'PLACED' && (order.payment_status === 'SUCCEEDED'
      ? <Action run={() => orderService.setStatus(order.id, 'ACCEPTED')} done={refresh}>Accept</Action>
      : <p className="text-sm text-muted">Payment confirmation is required before acceptance.</p>)}
    {order.status === 'ACCEPTED' && <Action run={() => orderService.setStatus(order.id, 'READY')} done={refresh}>Mark ready</Action>}
    {order.status === 'READY' && order.assigned_rider_id &&
      <Action run={() => orderService.setStatus(order.id, 'PICKED_UP')} done={refresh}>Mark picked up</Action>}
    {order.status === 'PICKED_UP' && <Action run={() => orderService.setStatus(order.id, 'DELIVERED')} done={refresh}>Mark delivered</Action>}
    {['PLACED', 'ACCEPTED', 'READY'].includes(order.status) &&
      <Action alt run={() => orderService.setStatus(order.id, 'CANCELLED')} done={refresh}>Cancel order</Action>}
  </div>
}

export const AdminOrders = () => <DataList title="Orders" load={orderService.adminOrders} empty="No orders found."
  actions={(order, reload) => <AdminOrderActions order={order} refresh={reload} />} />

export function AdminRestaurants() {
  const [editingId, setEditingId] = useState<string>()
  const [form, setForm] = useState({ name: '', lat: '', lng: '' })
  return <DataList title="Restaurants" load={restaurantService.list} empty="No restaurants found."
    actions={(restaurant: Restaurant, reload) => <>
      <button className="btn btn-alt" onClick={() => {
        setEditingId(restaurant.id)
        setForm({ name: restaurant.name, lat: String(restaurant.lat), lng: String(restaurant.lng) })
      }}>Edit details</button>
      {editingId === restaurant.id && <div className="w-full space-y-2">
        <input className="input" aria-label="Restaurant name" value={form.name} onChange={event => setForm({ ...form, name: event.target.value })} />
        <input className="input" aria-label="Restaurant latitude" type="number" step="any" value={form.lat} onChange={event => setForm({ ...form, lat: event.target.value })} />
        <input className="input" aria-label="Restaurant longitude" type="number" step="any" value={form.lng} onChange={event => setForm({ ...form, lng: event.target.value })} />
        <Action run={async () => {
          const lat = Number(form.lat)
          const lng = Number(form.lng)
          if (!form.name.trim() || !Number.isFinite(lat) || lat < -90 || lat > 90 || !Number.isFinite(lng) || lng < -180 || lng > 180) {
            throw new Error('Enter a restaurant name and valid coordinates.')
          }
          await restaurantService.updateProfile(restaurant.id, { name: form.name.trim(), lat, lng })
        }} done={() => { setEditingId(undefined); reload() }}>Save details</Action>
      </div>}
    </>} />
}

export function Riders() {
  return <State empty="Rider management is unavailable: the backend has no rider-list or rider-management endpoint." />
}

export function Dispatch() {
  return <State empty="Manual dispatch is unavailable: the backend dispatches orders automatically and exposes no admin dispatch endpoint." />
}

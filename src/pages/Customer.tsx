import { Check, MapPin, Minus, Plus } from 'lucide-react'
import axios from 'axios'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { Action, DataList, Spinner, State } from '../components/ui'
import { useCart } from '../context/CartContext'
import { useAsync } from '../hooks/useAsync'
import { errorText } from '../services/api'
import { orderService } from '../services/orderService'
import { restaurantService } from '../services/restaurantService'
import { subscribeTracking } from '../services/trackingService'
import { ORDER_STEPS, type Order, type PaymentOverview, type Tracking } from '../types'

function paymentErrorMessage(error: unknown) {
  if (axios.isAxiosError(error) && error.response?.status === 404) {
    return 'The running backend returned 404 for the M6 payment route. Rebuild or restart the backend, then retry.'
  }
  return errorText(error)
}

function isMissingPaymentRoute(error: unknown) {
  return axios.isAxiosError(error) && error.response?.status === 404
}

export const Restaurants = () => <DataList title="Restaurants" load={restaurantService.list} empty="No restaurants found."
  actions={restaurant => <Link className="btn" to={`/customer/restaurants/${restaurant.id}`}>View menu</Link>} />

export function Menu() {
  const { id = '' } = useParams()
  const { change, lines } = useCart()
  const [notice, setNotice] = useState('')
  return <>
    <DataList title="Menu" load={async () => (await restaurantService.menu(id)).filter(item => item.available)} empty="This restaurant has no available menu items."
      actions={item => <><button className="btn" onClick={() => setNotice(change(item, 1) ?? '')}><Plus size={16} />Add to cart</button><span className="self-center text-muted">{lines.find(line => line.item.id === item.id)?.qty}</span></>} />
    {notice && <p role="alert" className="text-dark">{notice}</p>}
  </>
}

function usePaymentDetails(orderId?: string) {
  const [order, setOrder] = useState<Order>()
  const [payments, setPayments] = useState<PaymentOverview>()
  const [orderError, setOrderError] = useState<unknown>()
  const [paymentError, setPaymentError] = useState<unknown>()
  const [revision, setRevision] = useState(0)
  const refresh = useCallback(() => setRevision(value => value + 1), [])

  useEffect(() => {
    if (!orderId) {
      setOrder(undefined)
      setPayments(undefined)
      setOrderError(undefined)
      setPaymentError(undefined)
      return
    }
    let active = true
    let timer: ReturnType<typeof setTimeout>
    const load = async () => {
      const [orderResult, paymentResult] = await Promise.allSettled([
        orderService.get(orderId),
        orderService.paymentDetails(orderId),
      ])
      if (!active) return

      if (orderResult.status === 'fulfilled') {
        setOrder(orderResult.value)
        setOrderError(undefined)
      } else {
        setOrderError(orderResult.reason)
      }

      if (paymentResult.status === 'fulfilled') {
        setPayments(paymentResult.value)
        setPaymentError(undefined)
        if (paymentResult.value.payment_status === 'PENDING'
          && paymentResult.value.attempts[0]?.status === 'PENDING') {
          timer = setTimeout(load, 1000)
        }
      } else {
        setPaymentError(new Error(paymentErrorMessage(paymentResult.reason)))
        if (!isMissingPaymentRoute(paymentResult.reason)) timer = setTimeout(load, 3000)
      }
    }
    void load()
    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [orderId, revision])

  return { order, payments, orderError, paymentError, refresh }
}

export function Cart() {
  const { lines, restaurantId, total, change, clear } = useCart()
  const { state } = useLocation()
  const [deliveryLocation, setDeliveryLocation] = useState<{ lat: number; lng: number }>()
  const [locationError, setLocationError] = useState('')
  const [createdOrderId, setCreatedOrderId] = useState<string>()
  const {
    order: createdOrder,
    payments,
    orderError,
    paymentError: paymentLoadError,
    refresh,
  } = usePaymentDetails(createdOrderId)
  const [paymentBusy, setPaymentBusy] = useState(false)
  const [paymentError, setPaymentError] = useState('')
  const idempotencyKey = useRef<string>()

  const startPayment = async (orderId: string) => {
    setPaymentBusy(true)
    setPaymentError('')
    try {
      await orderService.startPayment(orderId)
    } catch (error) {
      setPaymentError(paymentErrorMessage(error))
    } finally {
      refresh()
      setPaymentBusy(false)
    }
  }

  const captureLocation = () => {
    setLocationError('')
    if (!navigator.geolocation) {
      setLocationError('This browser does not support location sharing.')
      return
    }
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => setDeliveryLocation({ lat: coords.latitude, lng: coords.longitude }),
      error => setLocationError(error.message),
      { enableHighAccuracy: true, timeout: 15000 },
    )
  }
  const place = async () => {
    if (!restaurantId) throw new Error('Your cart needs items from one restaurant.')
    idempotencyKey.current ??= crypto.randomUUID()
    const order = await orderService.place({
      restaurantId,
      items: lines.map(line => ({ menuItemId: line.item.id, quantity: line.qty })),
      deliveryLocation,
    }, idempotencyKey.current)
    idempotencyKey.current = undefined
    setCreatedOrderId(order.id)
    clear()
    await startPayment(order.id)
  }

  if (createdOrderId) return (
    <section className="card mx-auto max-w-xl space-y-4">
      <h2 className="text-2xl">Order placed</h2>
      {!createdOrder && <p role="status">Refreshing order details...</p>}
      <p>Order #{createdOrderId} was created with status {createdOrder?.status ?? 'PLACED'}.</p>
      <p>Payment status: {payments?.payment_status ?? createdOrder?.payment_status ?? 'PENDING'}.</p>
      {payments?.attempts[0] && <p>Payment reference: <code>{payments.attempts[0].payment_reference}</code></p>}
      {paymentBusy && <p role="status">Mock payment is processing...</p>}
      {payments?.payment_status === 'SUCCEEDED' && <p role="status">Payment confirmed by the backend.</p>}
      {payments?.attempts[0]?.status === 'FAILED' && <p role="alert">Payment failed. The order remains unpaid and cannot be accepted.</p>}
      {paymentError.length > 0 && <p role="alert" className="text-dark">{paymentError}</p>}
      {paymentLoadError !== undefined && <State error={paymentLoadError} retry={refresh} />}
      {orderError !== undefined && <State error={orderError} retry={refresh} />}
      {createdOrder && (payments?.payment_status ?? createdOrder.payment_status) !== 'SUCCEEDED' && !paymentBusy && (
        <Action run={() => startPayment(createdOrderId)}>
          {payments?.attempts[0]?.status === 'FAILED' ? 'Retry mock payment' : 'Start mock payment'}
        </Action>
      )}
      <Link className="btn" to={`/customer/track/${createdOrderId}`}>Track order</Link>
    </section>
  )
  if (!lines.length) return <State empty="Your cart is empty. Add dishes from a restaurant menu." />
  return (
    <section className="card mx-auto max-w-xl space-y-4">
      <h2 className="text-2xl">Checkout</h2>
      {lines.map(({ item, qty }) => (
        <div key={item.id} className="flex items-center gap-3"><span className="flex-1">{item.name}</span>
          <button aria-label="Decrease" className="btn btn-alt p-2" onClick={() => change(item, -1)}><Minus size={14} /></button>{qty}
          <button aria-label="Increase" className="btn btn-alt p-2" onClick={() => change(item, 1)}><Plus size={14} /></button>
          <span className="w-20 text-right">₹{item.price * qty}</span></div>
      ))}
      <p className="flex justify-between border-t border-primary/10 pt-3 font-extrabold"><span>Item total</span><span>₹{total}</span></p>
      <div className="space-y-2 rounded-xl bg-soft p-4">
        <p className="font-semibold">Delivery location</p>
        <p className="text-sm text-muted">
          {deliveryLocation
            ? `Coordinates selected: ${deliveryLocation.lat.toFixed(5)}, ${deliveryLocation.lng.toFixed(5)}`
            : state?.address
              ? 'The backend does not accept a text address. Without GPS coordinates, it uses the restaurant location.'
              : 'Share your coordinates, or the backend uses the restaurant location.'}
        </p>
        <button type="button" className="btn btn-alt" onClick={captureLocation}><MapPin size={16} />Use current location</button>
        {locationError && <p role="alert" className="text-dark">{locationError}</p>}
      </div>
      <p className="text-sm text-muted">Checkout uses the mock online payment provider. The order is not accepted until the backend confirms payment.</p>
      <Action run={place}>Place order</Action>
    </section>
  )
}

export function Orders() {
  const { data: orders, error, loading, reload } = useAsync(orderService.myOrders)
  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl">Order history</h2>
        <button className="btn btn-alt" onClick={reload}>Refresh</button>
      </div>
      {loading ? <Spinner /> : error !== undefined ? <State error={error} retry={reload} />
        : !orders?.length ? <State empty="You have no orders yet." />
          : <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {orders.map(order => {
              const placedAt = new Date(order.created_at)
              return (
                <li key={order.id} className="card space-y-3">
                  <h3 className="break-all">Order #{order.id}</h3>
                  <p>Placed: {Number.isNaN(placedAt.getTime()) ? order.created_at : placedAt.toLocaleString()}</p>
                  <p>Total: ₹{order.total}</p>
                  <p>Order status: {order.status.replace(/_/g, ' ')}</p>
                  <p>Payment status: {order.payment_status}</p>
                  <Link className="btn" to={`/customer/track/${order.id}`}>Track order</Link>
                </li>
              )
            })}
          </ul>}
    </section>
  )
}

export function Track() {
  const { id = '' } = useParams()
  const [tracking, setTracking] = useState<Tracking>()
  const [error, setError] = useState<unknown>()
  const { order, payments, orderError, paymentError, refresh } = usePaymentDetails(id)
  useEffect(() => subscribeTracking(id, data => { setTracking(data); setError(undefined) }, setError), [id])
  const current = ORDER_STEPS.indexOf(tracking?.status as (typeof ORDER_STEPS)[number])
  const location = tracking?.riderLocation
  const startPayment = async () => {
    try {
      await orderService.startPayment(id)
    } finally {
      refresh()
    }
  }
  return (
    <section className="space-y-4"><h2 className="text-2xl">Order #{id}</h2>
      {!!error && <State error={error} />}
      {paymentError !== undefined && <State error={paymentError} retry={refresh} />}
      {orderError !== undefined && <State error={orderError} retry={refresh} />}
      {tracking?.status === 'CANCELLED' && <State empty="This order was cancelled." />}
      <div className="grid gap-4 md:grid-cols-2">
        <ol className="card space-y-4">{ORDER_STEPS.map((status, index) => (
          <li key={status} className={`flex items-center gap-3 ${index <= current ? 'font-semibold' : 'text-muted'}`}>
            <span className={`grid size-7 place-items-center rounded-full ${index <= current ? 'bg-primary text-white' : 'bg-soft'}`}>{index <= current && <Check size={14} />}</span>{status.replace('_', ' ')}</li>
        ))}</ol>
        <div className="card space-y-2"><h3>Rider tracking</h3>
          <p>The backend does not provide rider name or phone details.</p>
          <p className="text-4xl font-extrabold text-primary">{tracking?.etaMinutes != null ? `${tracking.etaMinutes} min` : 'ETA unavailable'}</p>
          {location && <a className="text-primary underline" target="_blank" rel="noreferrer" href={`https://www.openstreetmap.org/?mlat=${location.lat}&mlon=${location.lng}`}>View rider location</a>}
        </div>
      </div>
      <div className="card space-y-2">
        <h3>Payment</h3>
        <p>Order status: {tracking?.status ?? order?.status ?? 'Loading'}</p>
        <p>Payment status: {payments?.payment_status ?? order?.payment_status
          ?? (paymentError !== undefined ? 'Unavailable' : 'Loading')}</p>
        {payments?.attempts[0] && <>
          <p>Payment reference: <code>{payments.attempts[0].payment_reference}</code></p>
          <p>Attempt status: {payments.attempts[0].status}</p>
        </>}
        {payments?.payment_status === 'SUCCEEDED' && <p role="status">Payment confirmed by the backend.</p>}
        {payments?.attempts[0]?.status === 'FAILED' && payments.payment_status !== 'SUCCEEDED' &&
          <Action run={startPayment}>Retry mock payment</Action>}
        {!payments?.attempts.length && payments?.payment_status === 'PENDING' &&
          <Action run={startPayment}>Start mock payment</Action>}
      </div>
    </section>
  )
}

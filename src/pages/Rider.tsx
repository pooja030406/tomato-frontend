import { MapPin } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Action, DataList } from '../components/ui'
import { useAuth } from '../context/AuthContext'
import { errorText } from '../services/api'
import { riderService as api } from '../services/riderService'

export function Offers() {
  const { user } = useAuth()
  const riderId = user?.id ?? ''
  return <>
    <p className="text-sm text-muted">Share your location before accepting an offer; the backend checks rider availability and capacity.</p>
    <DataList key={riderId} title="Delivery offers" load={() => api.offers(riderId)} empty="No delivery offers right now."
      pollIntervalMs={5000}
      actions={(offer, reload) => <>
        <Action run={() => api.respond(riderId, offer, true)} done={reload}>Accept</Action>
        <Action alt run={() => api.respond(riderId, offer, false)} done={reload}>Reject</Action>
      </>} />
  </>
}

export function Active() {
  const { user } = useAuth()
  const riderId = user?.id ?? ''
  return <>
    <p className="text-sm text-muted">This list contains orders accepted in this browser session. The backend does not expose a complete assigned-deliveries list.</p>
    <DataList title="Active deliveries" load={() => api.deliveries(riderId)} empty="No active deliveries accepted in this browser session."
      actions={(order, reload) => order.status === 'READY'
        ? <Action run={() => api.setStatus(order.id, 'PICKED_UP')} done={reload}>Picked up</Action>
        : order.status === 'PICKED_UP'
          ? <Action run={() => api.setStatus(order.id, 'DELIVERED')} done={reload}>Delivered</Action>
          : undefined} />
  </>
}

/** Shares GPS at most every 5s while this page is open. */
export function LocationShare() {
  const { user } = useAuth()
  const [on, setOn] = useState(false)
  const [status, setStatus] = useState('Location sharing is off.')
  useEffect(() => {
    if (!on) return
    if (!navigator.geolocation) {
      setStatus('This device does not support location.')
      return
    }
    let last = 0
    setStatus('Waiting for GPS')
    const watch = navigator.geolocation.watchPosition(async ({ coords }) => {
      if (Date.now() - last < 5000) return
      last = Date.now()
      try {
        await api.sendLocation(user?.id ?? '', coords.latitude, coords.longitude)
        setStatus(`Sent ${coords.latitude.toFixed(5)}, ${coords.longitude.toFixed(5)}`)
      } catch (error) {
        setStatus(errorText(error))
      }
    }, error => setStatus(error.message), { enableHighAccuracy: true })
    return () => navigator.geolocation.clearWatch(watch)
  }, [on, user?.id])
  return (
    <section className="card mx-auto max-w-md space-y-4 text-center">
      <MapPin size={48} className="mx-auto text-primary" /><h2 className="text-2xl">Share your location</h2>
      <p role="status" className="text-muted">{status}</p>
      <button className="btn w-full" onClick={() => { setOn(!on); if (on) setStatus('Location sharing is off.') }}>{on ? 'Stop sharing' : 'Start sharing'}</button>
    </section>
  )
}

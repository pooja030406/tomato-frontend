import { MapPin } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Action, DataList } from '../components/ui'
import { errorText } from '../services/api'
import { riderService as api } from '../services/riderService'

export const Offers = () => <DataList title="Delivery offers" load={api.offers} empty="No offers right now. Refresh to check again."
  actions={(o, reload) => <><Action run={() => api.respond(o.id, true)} done={reload}>Accept</Action><Action alt run={() => api.respond(o.id, false)} done={reload}>Reject</Action></>} />

export const Active = () => <DataList title="Active deliveries" load={api.deliveries} empty="No active deliveries."
  actions={(d, reload) => <><Action run={() => api.setStatus(d.id, 'PICKED_UP')} done={reload}>Picked up</Action><Action alt run={() => api.setStatus(d.id, 'DELIVERED')} done={reload}>Delivered</Action></>} />

/** Shares GPS at most every 5s while this page is open. */
export function LocationShare() {
  const [on, setOn] = useState(false)
  const [status, setStatus] = useState('Location sharing is off.')
  useEffect(() => {
    if (!on) return
    if (!navigator.geolocation) return setStatus('This device does not support location.')
    let last = 0
    setStatus('Waiting for GPS')
    const watch = navigator.geolocation.watchPosition(async ({ coords }) => {
      if (Date.now() - last < 5000) return
      last = Date.now()
      try { await api.sendLocation(coords.latitude, coords.longitude); setStatus(`Sent ${coords.latitude.toFixed(5)}, ${coords.longitude.toFixed(5)}`) }
      catch (e) { setStatus(errorText(e)) }
    }, e => setStatus(e.message), { enableHighAccuracy: true })
    return () => navigator.geolocation.clearWatch(watch)
  }, [on])
  return (
    <section className="card mx-auto max-w-md space-y-4 text-center">
      <MapPin size={48} className="mx-auto text-primary" /><h2 className="text-2xl">Share your location</h2>
      <p role="status" className="text-muted">{status}</p>
      <button className="btn w-full" onClick={() => { setOn(!on); if (on) setStatus('Location sharing is off.') }}>{on ? 'Stop sharing' : 'Start sharing'}</button>
    </section>
  )
}

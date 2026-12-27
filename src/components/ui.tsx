import { Inbox, Loader2, TriangleAlert } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useAsync } from '../hooks/useAsync'
import { errorText } from '../services/api'
import type { Entity } from '../types'

export const Logo = () => (
  <Link to="/" className="flex items-center gap-2 text-xl font-extrabold">
    <span className="relative size-8 rounded-full bg-primary"><span className="absolute left-3 -top-1 h-3 w-2 rotate-45 rounded-full bg-dark" /></span>
    Tomato <span className="-ml-1">Live</span>
  </Link>
)
export function State({ error, empty, retry }: { error?: unknown; empty?: string; retry?: () => void }) {
  const Icon = error ? TriangleAlert : Inbox
  return (
    <div role="status" className="rounded-2xl border border-dashed border-primary/30 bg-soft p-8 text-center">
      <Icon className="mx-auto mb-3 text-primary" />
      <p className="text-muted">{error ? errorText(error) : empty}</p>
      {!!error && retry && <button className="btn mt-4" onClick={retry}>Try again</button>}
    </div>
  )
}
export const Spinner = () => <Loader2 aria-label="Loading" className="mx-auto my-10 animate-spin text-primary" />

/** Runs a service call with busy and error feedback. */
export function Action({ run, children, alt, done }: { run: () => Promise<unknown>; children: ReactNode; alt?: boolean; done?: () => void }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const click = async () => {
    setBusy(true); setError('')
    try { await run(); done?.() } catch (e) { setError(errorText(e)) } finally { setBusy(false) }
  }
  return (
    <span>
      <button className={`btn ${alt ? 'btn-alt' : ''}`} disabled={busy} onClick={click}>{children}</button>
      {error && <span role="alert" className="mt-1 block max-w-xs text-sm text-dark">{error}</span>}
    </span>
  )
}
/** Fetches and lists records with loading, empty and error states. */
export function DataList<T extends Entity>({ title, load, empty, actions, pollIntervalMs }: {
  title: string; load: () => Promise<T[]>; empty: string; actions?: (item: T, reload: () => void) => ReactNode
  pollIntervalMs?: number
}) {
  const { data, error, loading, reload } = useAsync(load, [title], pollIntervalMs)
  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between"><h2 className="text-2xl">{title}</h2><button className="btn btn-alt" onClick={reload}>Refresh</button></div>
      {loading ? <Spinner /> : error || !data?.length ? <State error={error} empty={empty} retry={reload} /> : (
        <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {data.map(item => (
            <li key={item.id} className="card space-y-3 transition hover:shadow-lg">
              <div className="flex justify-between gap-2"><h3>{item.name ?? `#${item.id}`}</h3>{item.status && <span className="rounded-full bg-soft px-3 py-1 text-xs font-semibold text-dark">{item.status.replace(/_/g, ' ')}</span>}</div>
              {typeof item.price === 'number' && <p className="font-semibold">₹{item.price}</p>}
              {typeof item.total === 'number' && <p className="font-semibold">Total: ₹{item.total}</p>}
              {typeof item.payment_status === 'string' && <p className="text-sm text-muted">Payment: {item.payment_status}</p>}
              {typeof item.available === 'boolean' && <p className="text-sm text-muted">{item.available ? 'Available' : 'Unavailable'}</p>}
              {actions && <div className="flex flex-wrap gap-2">{actions(item, reload)}</div>}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

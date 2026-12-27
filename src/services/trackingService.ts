import type { Tracking } from '../types'
import { BASE_URL, TOKEN_KEY, urlFor } from './api'

/** SSE over fetch, because EventSource cannot send the JWT header. Reconnects after 3s. */
export function subscribeTracking(orderId: string, onData: (t: Tracking) => void, onError: (e: unknown) => void) {
  const ctrl = new AbortController()
  let timer = 0
  const connect = async () => {
    try {
      const res = await fetch(BASE_URL + urlFor('tracking', { orderId }), {
        signal: ctrl.signal,
        headers: { Accept: 'text/event-stream', Authorization: `Bearer ${sessionStorage.getItem(TOKEN_KEY)}` },
      })
      if (res.status === 401) return void window.dispatchEvent(new Event('auth:expired'))
      if (res.status === 403) {
        onError(new Error('You are not allowed to track this order.'))
        return
      }
      if (!res.ok || !res.body) throw new Error(`Tracking failed (${res.status})`)
      const reader = res.body.pipeThrough(new TextDecoderStream()).getReader()
      let buffer = ''
      for (;;) {
        const { value, done } = await reader.read()
        if (done) break
        const events = (buffer + value).replace(/\r/g, '').split('\n\n')
        buffer = events.pop() ?? ''
        for (const event of events) {
          const data = event.split('\n').filter(l => l.startsWith('data:')).map(l => l.slice(5).trim()).join('\n')
          if (data) {
            try { onData(JSON.parse(data)) } catch (error) { onError(error) }
          }
        }
      }
      throw new Error('Connection closed. Reconnecting.')
    } catch (e) {
      if (ctrl.signal.aborted) return
      onError(e)
      timer = window.setTimeout(connect, 3000)
    }
  }
  void connect()
  return () => { ctrl.abort(); clearTimeout(timer) }
}

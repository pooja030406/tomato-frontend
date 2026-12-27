import { useCallback, useEffect, useRef, useState } from 'react'
export function useAsync<T>(load: () => Promise<T>, deps: unknown[] = [], pollIntervalMs?: number) {
  const [state, setState] = useState<{ data?: T; error?: unknown; loading: boolean }>({ loading: true })
  const [tick, setTick] = useState(0)
  const inFlight = useRef(false)
  const queued = useRef(false)
  const latestRun = useRef<(() => void) | null>(null)
  const loadRef = useRef(load)
  loadRef.current = load

  useEffect(() => {
    let live = true
    let timer: ReturnType<typeof setTimeout> | undefined
    const run = () => {
      if (!live) return
      if (inFlight.current) {
        queued.current = true
        return
      }

      inFlight.current = true
      setState(current => pollIntervalMs === undefined
        ? { loading: true }
        : { data: current.data, loading: current.data === undefined })
      void Promise.resolve()
        .then(() => loadRef.current())
        .then(data => { if (live) setState({ data, loading: false }) })
        .catch(error => { if (live) setState({ error, loading: false }) })
        .finally(() => {
          inFlight.current = false
          if (queued.current) {
            queued.current = false
            latestRun.current?.()
          } else if (live && pollIntervalMs !== undefined) {
            timer = setTimeout(run, pollIntervalMs)
          }
        })
    }

    latestRun.current = run
    run()
    return () => {
      live = false
      if (timer !== undefined) clearTimeout(timer)
      if (latestRun.current === run) latestRun.current = null
    }
  }, [tick, ...deps, pollIntervalMs])

  const reload = useCallback(() => {
    if (inFlight.current) queued.current = true
    else setTick(current => current + 1)
  }, [])
  return { ...state, reload }
}

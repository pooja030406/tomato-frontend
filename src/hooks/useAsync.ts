import { useCallback, useEffect, useState } from 'react'
export function useAsync<T>(load: () => Promise<T>, deps: unknown[] = []) {
  const [state, setState] = useState<{ data?: T; error?: unknown; loading: boolean }>({ loading: true })
  const [tick, setTick] = useState(0)
  useEffect(() => {
    let live = true
    setState({ loading: true })
    load().then(data => live && setState({ data, loading: false }), error => live && setState({ error, loading: false }))
    return () => { live = false }
  }, [tick, ...deps])
  return { ...state, reload: useCallback(() => setTick(t => t + 1), []) }
}

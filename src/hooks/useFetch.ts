import { useCallback, useEffect, useMemo, useState } from 'react'
import { isCancelled } from '../api/errors'

interface Settled<T> {
    source: unknown
    data?: T
    error?: unknown
}

// Runs `fetcher` whenever its identity changes (wrap it in useCallback with the
// inputs it depends on) and when reload() is called.
//
// Three behaviours matter:
//  - the request is aborted when the inputs change or the component unmounts,
//    so a slow earlier response can never overwrite a newer one;
//  - the previous data stays available while the next request is in flight, so
//    a table does not blank out on every page change;
//  - state is only set from the promise callbacks, never synchronously inside
//    the effect, so `loading` is derived rather than toggled.
export function useFetch<T>(fetcher: (signal: AbortSignal) => Promise<T>) {
    const [tick, setTick] = useState(0)
    const [result, setResult] = useState<Settled<T> | null>(null)

    // A new object per (fetcher, tick) pair: "is the latest result for the
    // latest request?" becomes a reference comparison.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    const source = useMemo(() => ({}), [fetcher, tick])

    useEffect(() => {
        const controller = new AbortController()
        fetcher(controller.signal).then(
            (data) => setResult({ source, data }),
            (error: unknown) => {
                if (controller.signal.aborted || isCancelled(error)) return
                setResult((prev) => ({ source, data: prev?.data, error }))
            },
        )
        return () => controller.abort()
    }, [fetcher, source])

    const settled = result?.source === source
    const reload = useCallback(() => setTick((t) => t + 1), [])

    return {
        data: result?.data,
        error: settled ? result?.error : undefined,
        loading: !settled,
        reload,
    }
}

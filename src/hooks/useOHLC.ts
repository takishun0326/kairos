import { useEffect } from 'react'
import { useChartStore } from '@/store/chartStore'
import { fetchOHLC } from '@/data/fetchOHLC'
import { getMockAnnotations } from '@/ai/mockAnnotations'

export function useOHLC() {
  const { symbol, timeframe, setOHLC, setLoading, setError, setAnnotations, setDemoMode } = useChartStore()

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)

    fetchOHLC(symbol, timeframe)
      .then(({ data, isDemo }) => {
        if (cancelled) return
        setOHLC(data)
        setDemoMode(isDemo)
        const latest = data[data.length - 1]?.close ?? 0
        setAnnotations(getMockAnnotations(symbol, latest))
      })
      .catch((e: unknown) => {
        if (cancelled) return
        setError(e instanceof Error ? e.message : 'データ取得エラー')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => { cancelled = true }
  }, [symbol, timeframe, setOHLC, setLoading, setError, setAnnotations, setDemoMode])
}

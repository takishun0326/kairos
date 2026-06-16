import { useMemo } from 'react'
import { useChartStore } from '@/store/chartStore'
import { indicatorRegistry } from '@/indicators/registry'

export function useIndicators() {
  const { ohlc, indicators } = useChartStore()

  return useMemo(() => {
    const results: Record<string, unknown> = {}
    for (const def of indicatorRegistry) {
      const state = indicators[def.id]
      if (!state?.enabled || ohlc.length === 0) continue
      results[def.id] = def.compute(ohlc, state.params)
    }
    return results
  }, [ohlc, indicators])
}

import { useRef, useCallback } from 'react'
import type { IChartApi } from 'lightweight-charts'

export function useChartSync() {
  const chartsRef = useRef<IChartApi[]>([])

  const registerChart = useCallback((chart: IChartApi) => {
    chartsRef.current.push(chart)

    chart.timeScale().subscribeVisibleLogicalRangeChange((range) => {
      if (range == null) return
      for (const c of chartsRef.current) {
        if (c === chart) continue
        c.timeScale().setVisibleLogicalRange(range)
      }
    })

    return () => {
      chartsRef.current = chartsRef.current.filter((c) => c !== chart)
    }
  }, [])

  return { registerChart }
}

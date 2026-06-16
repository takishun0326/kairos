import { useEffect, useRef } from 'react'
import { createChart, LineSeries, type IChartApi } from 'lightweight-charts'
import { useChartStore } from '@/store/chartStore'
import { useIndicators } from '@/hooks/useIndicators'
import type { StochasticResult } from '@/indicators/core/stochastic'
import type { ISeriesApiAny } from '../Chart/types'

const BASE_OPTIONS = {
  layout: {
    background: { color: '#0d0f14' },
    textColor: '#6b7a96',
    fontSize: 10,
    fontFamily: '"JetBrains Mono", monospace',
  },
  grid: { vertLines: { color: '#1e2633' }, horzLines: { color: '#1e2633' } },
  crosshair: {
    vertLine: { color: '#3d4a62', labelBackgroundColor: '#253040' },
    horzLine: { color: '#3d4a62', labelBackgroundColor: '#253040' },
  },
  rightPriceScale: { borderColor: '#1e2633', scaleMargins: { top: 0.1, bottom: 0.1 } },
  timeScale: { borderColor: '#1e2633', rightOffset: 5 },
} as const

interface Props {
  onRegister?: (chart: IChartApi) => () => void
  height: number
}

export function StochasticChart({ onRegister, height }: Props) {
  const containerRef = useRef<HTMLDivElement>(null)
  const chartRef = useRef<IChartApi | null>(null)
  const seriesRefs = useRef<ISeriesApiAny[]>([])
  const { indicators } = useChartStore()
  const computed = useIndicators()

  useEffect(() => {
    if (!containerRef.current) return
    const chart = createChart(containerRef.current, {
      ...BASE_OPTIONS,
      width: containerRef.current.clientWidth,
      height,
      timeScale: { ...BASE_OPTIONS.timeScale, visible: true },
    })
    chartRef.current = chart
    const unregister = onRegister?.(chart)
    const ro = new ResizeObserver(() => {
      if (containerRef.current) chart.applyOptions({ width: containerRef.current.clientWidth })
    })
    ro.observe(containerRef.current)
    return () => { unregister?.(); ro.disconnect(); chart.remove(); chartRef.current = null }
  }, [height, onRegister])

  useEffect(() => {
    const chart = chartRef.current
    if (!chart) return
    seriesRefs.current.forEach((s) => { try { chart.removeSeries(s) } catch { /**/ } })
    seriesRefs.current = []

    const state = indicators['stochastic']
    if (!state?.enabled || !computed['stochastic']) return
    const { kLine, dLine } = computed['stochastic'] as StochasticResult

    const kS = chart.addSeries(LineSeries, { color: '#d4891a', lineWidth: 1, priceLineVisible: false, title: '%K' })
    kS.setData(kLine)
    seriesRefs.current.push(kS as ISeriesApiAny)

    const dS = chart.addSeries(LineSeries, { color: '#9b7ecb', lineWidth: 1, priceLineVisible: false, title: '%D' })
    dS.setData(dLine)
    seriesRefs.current.push(dS as ISeriesApiAny)

    kS.createPriceLine({ price: 80, color: '#e0525250', lineWidth: 1, lineStyle: 1, axisLabelVisible: false, title: '' })
    kS.createPriceLine({ price: 20, color: '#4a9eff50', lineWidth: 1, lineStyle: 1, axisLabelVisible: false, title: '' })
  }, [indicators, computed])

  return (
    <div className="relative">
      <span className="absolute top-1 left-2 text-xs text-textMute font-mono z-10 select-none">Stoch</span>
      <div ref={containerRef} style={{ height }} />
    </div>
  )
}

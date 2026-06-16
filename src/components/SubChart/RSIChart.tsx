import { useEffect, useRef } from 'react'
import {
  createChart,
  LineSeries,
  type IChartApi,
} from 'lightweight-charts'
import { useChartStore } from '@/store/chartStore'
import { useIndicators } from '@/hooks/useIndicators'
import type { RSIResult } from '@/indicators/core/rsi'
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
  timeScale: { borderColor: '#1e2633', visible: false },
} as const

interface Props {
  onRegister?: (chart: IChartApi) => () => void
  height: number
}

export function RSIChart({ onRegister, height }: Props) {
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

    const rsiState = indicators['rsi']
    if (!rsiState?.enabled || !computed['rsi']) return

    const { series, overboughtLevel, oversoldLevel } = computed['rsi'] as RSIResult

    const rsiSeries = chart.addSeries(LineSeries, {
      color: '#d4891a',
      lineWidth: 1,
      priceLineVisible: false,
      lastValueVisible: true,
      title: 'RSI',
    })
    rsiSeries.setData(series)
    seriesRefs.current.push(rsiSeries as ISeriesApiAny)

    rsiSeries.createPriceLine({ price: overboughtLevel, color: '#e0525260', lineWidth: 1, lineStyle: 1, axisLabelVisible: false, title: '' })
    rsiSeries.createPriceLine({ price: oversoldLevel, color: '#4a9eff60', lineWidth: 1, lineStyle: 1, axisLabelVisible: false, title: '' })
    rsiSeries.createPriceLine({ price: 50, color: '#3d4a62', lineWidth: 1, lineStyle: 1, axisLabelVisible: false, title: '' })
  }, [indicators, computed])

  return (
    <div className="relative">
      <span className="absolute top-1 left-2 text-xs text-textMute font-mono z-10 select-none">RSI</span>
      <div ref={containerRef} style={{ height }} />
    </div>
  )
}

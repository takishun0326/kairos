import { useEffect, useRef } from 'react'
import {
  createChart,
  LineSeries,
  HistogramSeries,
  type IChartApi,
} from 'lightweight-charts'
import { useChartStore } from '@/store/chartStore'
import { useIndicators } from '@/hooks/useIndicators'
import type { MACDResult } from '@/indicators/core/macd'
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
  rightPriceScale: { borderColor: '#1e2633', scaleMargins: { top: 0.15, bottom: 0.15 } },
  timeScale: { borderColor: '#1e2633', rightOffset: 5 },
} as const

interface Props {
  onRegister?: (chart: IChartApi) => () => void
  height: number
  showTimeAxis?: boolean
}

export function MACDChart({ onRegister, height, showTimeAxis = false }: Props) {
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
      timeScale: { ...BASE_OPTIONS.timeScale, visible: showTimeAxis },
    })
    chartRef.current = chart
    const unregister = onRegister?.(chart)

    const ro = new ResizeObserver(() => {
      if (containerRef.current) chart.applyOptions({ width: containerRef.current.clientWidth })
    })
    ro.observe(containerRef.current)

    return () => { unregister?.(); ro.disconnect(); chart.remove(); chartRef.current = null }
  }, [height, onRegister, showTimeAxis])

  useEffect(() => {
    const chart = chartRef.current
    if (!chart) return

    seriesRefs.current.forEach((s) => { try { chart.removeSeries(s) } catch { /**/ } })
    seriesRefs.current = []

    const macdState = indicators['macd']
    if (!macdState?.enabled || !computed['macd']) return

    const { macdLine, signalLine, histogram } = computed['macd'] as MACDResult

    const histSeries = chart.addSeries(HistogramSeries, {
      color: '#4a9eff40',
      priceLineVisible: false,
      lastValueVisible: false,
    })
    histSeries.setData(
      histogram.map((p) => ({
        ...p,
        color: p.value >= 0 ? '#26a26960' : '#e0525260',
      }))
    )
    seriesRefs.current.push(histSeries as ISeriesApiAny)

    const macdS = chart.addSeries(LineSeries, { color: '#4a9eff', lineWidth: 1, priceLineVisible: false, title: 'MACD' })
    macdS.setData(macdLine)
    seriesRefs.current.push(macdS as ISeriesApiAny)

    const sigS = chart.addSeries(LineSeries, { color: '#e05252', lineWidth: 1, priceLineVisible: false, title: 'SIG' })
    sigS.setData(signalLine)
    seriesRefs.current.push(sigS as ISeriesApiAny)
  }, [indicators, computed])

  return (
    <div className="relative">
      <span className="absolute top-1 left-2 text-xs text-textMute font-mono z-10 select-none">MACD</span>
      <div ref={containerRef} style={{ height }} />
    </div>
  )
}

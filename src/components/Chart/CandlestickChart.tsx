import { useEffect, useRef } from 'react'
import {
  createChart,
  CandlestickSeries,
  HistogramSeries,
  LineSeries,
  type IChartApi,
  type CandlestickSeriesOptions,
  type DeepPartial,
} from 'lightweight-charts'
import { useChartStore } from '@/store/chartStore'
import { useIndicators } from '@/hooks/useIndicators'
import type { SeriesPoint } from '@/data/types'
import type { ISeriesApiAny } from './types'

const MA_COLORS = ['#d4891a', '#4a9eff', '#9b7ecb']

const CHART_OPTIONS = {
  layout: {
    background: { color: '#0d0f14' },
    textColor: '#6b7a96',
    fontSize: 11,
    fontFamily: '"JetBrains Mono", monospace',
  },
  grid: {
    vertLines: { color: '#1e2633' },
    horzLines: { color: '#1e2633' },
  },
  crosshair: {
    vertLine: { color: '#3d4a62', labelBackgroundColor: '#253040' },
    horzLine: { color: '#3d4a62', labelBackgroundColor: '#253040' },
  },
  rightPriceScale: {
    borderColor: '#1e2633',
    scaleMargins: { top: 0.08, bottom: 0.28 },
  },
  timeScale: {
    borderColor: '#1e2633',
    rightOffset: 5,
  },
} as const

interface Props {
  onRegister?: (chart: IChartApi) => () => void
  height: number
}

export function CandlestickChart({ onRegister, height }: Props) {
  const containerRef = useRef<HTMLDivElement>(null)
  const chartRef = useRef<IChartApi | null>(null)
  const seriesRefs = useRef<ISeriesApiAny[]>([])
  const { ohlc, indicators, annotations } = useChartStore()
  const computed = useIndicators()

  useEffect(() => {
    if (!containerRef.current) return
    const chart = createChart(containerRef.current, {
      ...CHART_OPTIONS,
      width: containerRef.current.clientWidth,
      height,
      handleScale: { mouseWheel: true, pinch: true },
      handleScroll: true,
    })
    chartRef.current = chart

    const unregister = onRegister?.(chart)

    const ro = new ResizeObserver(() => {
      if (containerRef.current) {
        chart.applyOptions({ width: containerRef.current.clientWidth, height })
      }
    })
    ro.observe(containerRef.current)

    return () => {
      unregister?.()
      ro.disconnect()
      chart.remove()
      chartRef.current = null
    }
  }, [height, onRegister])

  useEffect(() => {
    const chart = chartRef.current
    if (!chart || ohlc.length === 0) return

    seriesRefs.current.forEach((s) => { try { chart.removeSeries(s) } catch { /**/ } })
    seriesRefs.current = []

    const candleSeries = chart.addSeries(CandlestickSeries, {
      upColor: '#26a269',
      downColor: '#e05252',
      borderUpColor: '#26a269',
      borderDownColor: '#e05252',
      wickUpColor: '#26a269',
      wickDownColor: '#e05252',
      priceScaleId: 'right',
    } as DeepPartial<CandlestickSeriesOptions>)
    candleSeries.setData(ohlc)
    seriesRefs.current.push(candleSeries as ISeriesApiAny)

    // 出来高
    const volSeries = chart.addSeries(HistogramSeries, {
      priceScaleId: 'volume',
      priceFormat: { type: 'volume' },
    })
    chart.priceScale('volume').applyOptions({
      scaleMargins: { top: 0.75, bottom: 0 },
    })
    volSeries.setData(
      ohlc.map((d) => ({
        time: d.time,
        value: d.volume,
        color: d.close >= d.open ? '#26a26940' : '#e0525240',
      }))
    )
    seriesRefs.current.push(volSeries as ISeriesApiAny)

    // MA
    const maState = indicators['ma']
    if (maState?.enabled && computed['ma']) {
      const { lines } = computed['ma'] as { lines: SeriesPoint[][] }
      const periods = [
        Number(maState.params.period1 ?? 25),
        Number(maState.params.period2 ?? 75),
        Number(maState.params.period3 ?? 200),
      ]
      lines.forEach((line, i) => {
        if (line.length === 0) return
        const s = chart.addSeries(LineSeries, {
          color: MA_COLORS[i],
          lineWidth: 1,
          priceLineVisible: false,
          lastValueVisible: true,
          title: `MA${periods[i]}`,
        })
        s.setData(line)
        seriesRefs.current.push(s as ISeriesApiAny)
      })
    }

    // ボリンジャー
    const bbState = indicators['bollinger']
    if (bbState?.enabled && computed['bollinger']) {
      const { upper, middle, lower } = computed['bollinger'] as {
        upper: SeriesPoint[]; middle: SeriesPoint[]; lower: SeriesPoint[]
      }
      for (const [data, color, title] of [
        [upper, '#9b7ecb80', 'BB+'],
        [middle, '#9b7ecb', 'BB'],
        [lower, '#9b7ecb80', 'BB-'],
      ] as [SeriesPoint[], string, string][]) {
        const s = chart.addSeries(LineSeries, {
          color,
          lineWidth: 1,
          priceLineVisible: false,
          lastValueVisible: false,
          title,
        })
        s.setData(data)
        seriesRefs.current.push(s as ISeriesApiAny)
      }
    }

    // AIアノテーション（水平線・トレンドライン）
    for (const ann of annotations) {
      if (!ann.enabled) continue
      if (ann.points.length < 1) continue

      const color = ann.type === 'support' ? '#4a9eff' :
        ann.type === 'resistance' ? '#ff6b6b' :
        ann.type === 'entry' ? '#52c97a' : '#d4891a'

      if (ann.type === 'entry' || ann.points.length === 1) {
        candleSeries.createPriceLine({
          price: ann.points[0].value,
          color,
          lineWidth: 1,
          lineStyle: 3,
          axisLabelVisible: true,
          title: ann.type === 'entry' ? '▲ エントリー' : '',
        })
      } else {
        const s = chart.addSeries(LineSeries, {
          color,
          lineWidth: 1,
          lineStyle: 2,
          priceLineVisible: false,
          lastValueVisible: false,
        })
        s.setData(ann.points.map((p) => ({ time: p.time as `${number}-${number}-${number}`, value: p.value })))
        seriesRefs.current.push(s as ISeriesApiAny)
      }
    }

    chart.timeScale().fitContent()
  }, [ohlc, indicators, computed, annotations])

  return <div ref={containerRef} className="w-full" style={{ height }} />
}

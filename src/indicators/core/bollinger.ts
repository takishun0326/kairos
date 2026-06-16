import type { OHLCData, SeriesPoint } from '@/data/types'

export function computeBollinger(
  ohlc: OHLCData[],
  params: Record<string, number | string>
): { upper: SeriesPoint[]; middle: SeriesPoint[]; lower: SeriesPoint[] } {
  const period = Number(params.period ?? 20)
  const sigma = Number(params.sigma ?? 2)
  const closes = ohlc.map((d) => d.close)

  const upper: SeriesPoint[] = []
  const middle: SeriesPoint[] = []
  const lower: SeriesPoint[] = []

  for (let i = period - 1; i < closes.length; i++) {
    const slice = closes.slice(i - period + 1, i + 1)
    const mean = slice.reduce((a, b) => a + b, 0) / period
    const variance = slice.reduce((a, b) => a + (b - mean) ** 2, 0) / period
    const sd = Math.sqrt(variance)
    const time = ohlc[i].time
    middle.push({ time, value: mean })
    upper.push({ time, value: mean + sigma * sd })
    lower.push({ time, value: mean - sigma * sd })
  }

  return { upper, middle, lower }
}

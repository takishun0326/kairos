import type { OHLCData, SeriesPoint } from '@/data/types'

export interface StochasticResult {
  kLine: SeriesPoint[]
  dLine: SeriesPoint[]
}

function smaOf(vals: number[], period: number): (number | null)[] {
  return vals.map((_, i) => {
    if (i < period - 1) return null
    return vals.slice(i - period + 1, i + 1).reduce((a, b) => a + b, 0) / period
  })
}

export function computeStochastic(
  ohlc: OHLCData[],
  params: Record<string, number | string>
): StochasticResult {
  const k = Number(params.k ?? 14)
  const d = Number(params.d ?? 3)

  const rawK: (number | null)[] = ohlc.map((_, i) => {
    if (i < k - 1) return null
    const slice = ohlc.slice(i - k + 1, i + 1)
    const highest = Math.max(...slice.map((s) => s.high))
    const lowest = Math.min(...slice.map((s) => s.low))
    if (highest === lowest) return 50
    return ((ohlc[i].close - lowest) / (highest - lowest)) * 100
  })

  const kVals = rawK.filter((v): v is number => v !== null)
  const kTimes = ohlc.slice(k - 1).map((d) => d.time)

  const dVals = smaOf(kVals, d)

  const kLine: SeriesPoint[] = kVals.map((v, i) => ({ time: kTimes[i], value: v }))
  const dLine: SeriesPoint[] = dVals
    .map((v, i) => (v != null ? { time: kTimes[i], value: v } : null))
    .filter(Boolean) as SeriesPoint[]

  return { kLine, dLine }
}

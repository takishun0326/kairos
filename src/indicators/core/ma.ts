import type { OHLCData, SeriesPoint } from '@/data/types'

function sma(closes: number[], period: number): (number | null)[] {
  return closes.map((_, i) => {
    if (i < period - 1) return null
    let sum = 0
    for (let j = i - period + 1; j <= i; j++) sum += closes[j]
    return sum / period
  })
}

function ema(closes: number[], period: number): (number | null)[] {
  const k = 2 / (period + 1)
  const result: (number | null)[] = new Array(period - 1).fill(null)
  let prev = closes.slice(0, period).reduce((a, b) => a + b, 0) / period
  result.push(prev)
  for (let i = period; i < closes.length; i++) {
    prev = closes[i] * k + prev * (1 - k)
    result.push(prev)
  }
  return result
}

export function computeMA(
  ohlc: OHLCData[],
  params: Record<string, number | string>
): { lines: SeriesPoint[][] } {
  const closes = ohlc.map((d) => d.close)
  const periods = [
    Number(params.period1 ?? 25),
    Number(params.period2 ?? 75),
    Number(params.period3 ?? 200),
  ]
  const type = String(params.type ?? 'SMA')
  const fn = type === 'EMA' ? ema : sma

  return {
    lines: periods.map((period) => {
      const vals = fn(closes, period)
      return ohlc
        .map((d, i) => (vals[i] != null ? { time: d.time, value: vals[i]! } : null))
        .filter(Boolean) as SeriesPoint[]
    }),
  }
}

import type { OHLCData, SeriesPoint } from '@/data/types'

export interface RSIResult {
  series: SeriesPoint[]
  overboughtLevel: number
  oversoldLevel: number
}

export function computeRSI(
  ohlc: OHLCData[],
  params: Record<string, number | string>
): RSIResult {
  const period = Number(params.period ?? 14)
  const overbought = Number(params.overbought ?? 70)
  const oversold = Number(params.oversold ?? 30)
  const closes = ohlc.map((d) => d.close)
  const series: SeriesPoint[] = []

  let avgGain = 0
  let avgLoss = 0

  for (let i = 1; i <= period; i++) {
    const diff = closes[i] - closes[i - 1]
    if (diff > 0) avgGain += diff
    else avgLoss += -diff
  }
  avgGain /= period
  avgLoss /= period

  const rs = avgLoss === 0 ? 100 : avgGain / avgLoss
  series.push({ time: ohlc[period].time, value: 100 - 100 / (1 + rs) })

  for (let i = period + 1; i < closes.length; i++) {
    const diff = closes[i] - closes[i - 1]
    const gain = diff > 0 ? diff : 0
    const loss = diff < 0 ? -diff : 0
    avgGain = (avgGain * (period - 1) + gain) / period
    avgLoss = (avgLoss * (period - 1) + loss) / period
    const rs2 = avgLoss === 0 ? 100 : avgGain / avgLoss
    series.push({ time: ohlc[i].time, value: 100 - 100 / (1 + rs2) })
  }

  return { series, overboughtLevel: overbought, oversoldLevel: oversold }
}

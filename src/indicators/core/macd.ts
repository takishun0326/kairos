import type { OHLCData, SeriesPoint } from '@/data/types'

function ema(closes: number[], period: number): number[] {
  const k = 2 / (period + 1)
  const result: number[] = []
  let prev = closes.slice(0, period).reduce((a, b) => a + b, 0) / period
  for (let i = 0; i < closes.length; i++) {
    if (i < period - 1) { result.push(NaN); continue }
    if (i === period - 1) { result.push(prev); continue }
    prev = closes[i] * k + prev * (1 - k)
    result.push(prev)
  }
  return result
}

export interface MACDResult {
  macdLine: SeriesPoint[]
  signalLine: SeriesPoint[]
  histogram: SeriesPoint[]
}

export function computeMACD(
  ohlc: OHLCData[],
  params: Record<string, number | string>
): MACDResult {
  const fast = Number(params.fast ?? 12)
  const slow = Number(params.slow ?? 26)
  const signal = Number(params.signal ?? 9)
  const closes = ohlc.map((d) => d.close)

  const fastEma = ema(closes, fast)
  const slowEma = ema(closes, slow)

  const macdVals: number[] = []
  const macdTimes: string[] = []

  for (let i = slow - 1; i < closes.length; i++) {
    if (isNaN(fastEma[i]) || isNaN(slowEma[i])) continue
    macdVals.push(fastEma[i] - slowEma[i])
    macdTimes.push(ohlc[i].time)
  }

  const k = 2 / (signal + 1)
  const signalVals: number[] = []
  let prevSig = macdVals.slice(0, signal).reduce((a, b) => a + b, 0) / signal
  for (let i = 0; i < macdVals.length; i++) {
    if (i < signal - 1) { signalVals.push(NaN); continue }
    if (i === signal - 1) { signalVals.push(prevSig); continue }
    prevSig = macdVals[i] * k + prevSig * (1 - k)
    signalVals.push(prevSig)
  }

  const macdLine: SeriesPoint[] = []
  const signalLine: SeriesPoint[] = []
  const histogram: SeriesPoint[] = []

  for (let i = signal - 1; i < macdVals.length; i++) {
    if (isNaN(signalVals[i])) continue
    const t = macdTimes[i]
    macdLine.push({ time: t, value: macdVals[i] })
    signalLine.push({ time: t, value: signalVals[i] })
    histogram.push({ time: t, value: macdVals[i] - signalVals[i] })
  }

  return { macdLine, signalLine, histogram }
}

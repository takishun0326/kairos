import type { OHLCData, Timeframe } from './types'
import { TIMEFRAME_RANGE } from './types'
import { generateDemoOHLC } from './demoData'

interface YahooQuote {
  timestamp: number[]
  indicators: {
    quote: [{
      open: (number | null)[]
      high: (number | null)[]
      low: (number | null)[]
      close: (number | null)[]
      volume: (number | null)[]
    }]
  }
}

function toDateStr(ts: number): string {
  const d = new Date(ts * 1000)
  return d.toISOString().slice(0, 10)
}

function parseYahooResponse(json: unknown): OHLCData[] {
  const result = (json as { chart?: { result?: YahooQuote[] } })?.chart?.result?.[0]
  if (!result) throw new Error('レスポンス解析失敗')

  const { timestamp, indicators } = result
  const q = indicators.quote[0]
  const data: OHLCData[] = []

  for (let i = 0; i < timestamp.length; i++) {
    const o = q.open[i], h = q.high[i], l = q.low[i], c = q.close[i], v = q.volume[i]
    if (o == null || h == null || l == null || c == null || v == null) continue
    data.push({ time: toDateStr(timestamp[i]), open: o, high: h, low: l, close: c, volume: v })
  }

  return data.sort((a, b) => a.time.localeCompare(b.time))
}

const DEMO_MODE_KEY = 'kairos:demo-mode'

export async function fetchOHLC(symbol: string, interval: Timeframe): Promise<{ data: OHLCData[]; isDemo: boolean }> {
  const range = TIMEFRAME_RANGE[interval]
  const url = `/api/yahoo/v8/finance/chart/${encodeURIComponent(symbol)}?interval=${interval}&range=${range}`

  try {
    const res = await fetch(url)
    const json = await res.json()

    if (!res.ok || !json?.chart?.result?.[0]) {
      throw new Error(`API エラー: ${json?.chart?.error?.description ?? res.status}`)
    }

    const data = parseYahooResponse(json)
    if (data.length === 0) throw new Error('データなし')

    sessionStorage.removeItem(DEMO_MODE_KEY)
    return { data, isDemo: false }
  } catch {
    const days = interval === '1mo' ? 520 : interval === '1wk' ? 260 : 260
    const data = generateDemoOHLC(symbol, days)
    sessionStorage.setItem(DEMO_MODE_KEY, '1')
    return { data, isDemo: true }
  }
}

export function isDemoMode(): boolean {
  return sessionStorage.getItem(DEMO_MODE_KEY) === '1'
}

import type { OHLCData } from './types'

export function generateDemoOHLC(symbol: string, days: number = 260): OHLCData[] {
  const seed = symbol.split('').reduce((a, c) => a + c.charCodeAt(0), 0)
  let rng = seed

  function rand() {
    rng ^= rng << 13; rng ^= rng >> 17; rng ^= rng << 5
    return (rng >>> 0) / 0xFFFFFFFF
  }

  const basePrice = 2000 + rand() * 3000
  const data: OHLCData[] = []
  let price = basePrice
  const end = new Date()
  end.setHours(0, 0, 0, 0)

  for (let i = days; i >= 0; i--) {
    const d = new Date(end)
    d.setDate(d.getDate() - i)
    const dow = d.getDay()
    if (dow === 0 || dow === 6) continue

    const dailyChange = (rand() - 0.49) * 0.025
    const open = price * (1 + (rand() - 0.5) * 0.01)
    const close = open * (1 + dailyChange)
    const high = Math.max(open, close) * (1 + rand() * 0.015)
    const low = Math.min(open, close) * (1 - rand() * 0.015)
    const volume = Math.round((500000 + rand() * 2000000) * (Math.abs(dailyChange) * 50 + 1))

    data.push({
      time: d.toISOString().slice(0, 10),
      open: Math.round(open * 10) / 10,
      high: Math.round(high * 10) / 10,
      low: Math.round(low * 10) / 10,
      close: Math.round(close * 10) / 10,
      volume,
    })
    price = close
  }

  return data
}

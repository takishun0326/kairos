import type { AIAnnotation } from './types'

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function getMockAnnotations(_symbol: string, latestClose: number): AIAnnotation[] {
  const support1 = Math.round(latestClose * 0.93)
  const support2 = Math.round(latestClose * 0.86)
  const resistance = Math.round(latestClose * 1.08)

  const today = new Date()
  const fmt = (d: Date) => d.toISOString().slice(0, 10)
  const daysBefore = (n: number) => { const d = new Date(today); d.setDate(d.getDate() - n); return fmt(d) }
  const daysAfter = (n: number) => { const d = new Date(today); d.setDate(d.getDate() + n); return fmt(d) }

  return [
    {
      id: 'mock-support-1',
      type: 'support',
      points: [
        { time: daysBefore(180), value: support1 },
        { time: daysAfter(30), value: support1 },
      ],
      confidence: 0.80,
      reason: `過去4回 ¥${support1.toLocaleString()} 付近で反発を確認`,
      indicators: ['MA75', 'Volume'],
      enabled: true,
    },
    {
      id: 'mock-entry-1',
      type: 'entry',
      points: [{ time: daysAfter(4), value: support1 }],
      confidence: 0.62,
      reason: 'RSI30割れ + MA75サポートの重複ゾーン',
      indicators: ['RSI', 'MA75'],
      enabled: true,
    },
    {
      id: 'mock-resistance-1',
      type: 'resistance',
      points: [
        { time: daysBefore(180), value: resistance },
        { time: daysAfter(30), value: resistance },
      ],
      confidence: 0.45,
      reason: `直近高値 ¥${resistance.toLocaleString()} が壁として機能`,
      indicators: ['MA200'],
      enabled: false,
    },
    {
      id: 'mock-support-2',
      type: 'support',
      points: [
        { time: daysBefore(180), value: support2 },
        { time: daysAfter(30), value: support2 },
      ],
      confidence: 0.35,
      reason: '長期サポートゾーン（強度低）',
      indicators: ['MA200'],
      enabled: false,
    },
  ]
}

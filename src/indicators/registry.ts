import type { OHLCData } from '@/data/types'
import { computeMA } from './core/ma'
import { computeBollinger } from './core/bollinger'
import { computeRSI } from './core/rsi'
import { computeMACD } from './core/macd'
import { computeStochastic } from './core/stochastic'

export type IndicatorCategory = 'overlay' | 'oscillator' | 'volume' | 'optional'

export interface IndicatorParam {
  key: string
  label: string
  type: 'number' | 'select'
  default: number | string
  options?: string[]
  min?: number
  max?: number
}

export interface IndicatorDefinition {
  id: string
  name: string
  category: IndicatorCategory
  defaultEnabled: boolean
  params: IndicatorParam[]
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  compute: (ohlc: OHLCData[], params: Record<string, number | string>) => any
}

export const indicatorRegistry: IndicatorDefinition[] = [
  {
    id: 'ma',
    name: '移動平均線',
    category: 'overlay',
    defaultEnabled: true,
    params: [
      { key: 'period1', label: '短期', type: 'number', default: 25, min: 1, max: 500 },
      { key: 'period2', label: '中期', type: 'number', default: 75, min: 1, max: 500 },
      { key: 'period3', label: '長期', type: 'number', default: 200, min: 1, max: 500 },
      { key: 'type', label: '種類', type: 'select', default: 'SMA', options: ['SMA', 'EMA'] },
    ],
    compute: computeMA,
  },
  {
    id: 'bollinger',
    name: 'ボリンジャーバンド',
    category: 'overlay',
    defaultEnabled: false,
    params: [
      { key: 'period', label: '期間', type: 'number', default: 20, min: 2, max: 200 },
      { key: 'sigma', label: 'σ', type: 'number', default: 2, min: 0.5, max: 5 },
    ],
    compute: computeBollinger,
  },
  {
    id: 'rsi',
    name: 'RSI',
    category: 'oscillator',
    defaultEnabled: true,
    params: [
      { key: 'period', label: '期間', type: 'number', default: 14, min: 2, max: 100 },
      { key: 'overbought', label: '買われすぎ', type: 'number', default: 70, min: 50, max: 100 },
      { key: 'oversold', label: '売られすぎ', type: 'number', default: 30, min: 0, max: 50 },
    ],
    compute: computeRSI,
  },
  {
    id: 'macd',
    name: 'MACD',
    category: 'oscillator',
    defaultEnabled: true,
    params: [
      { key: 'fast', label: '短期EMA', type: 'number', default: 12, min: 1, max: 100 },
      { key: 'slow', label: '長期EMA', type: 'number', default: 26, min: 1, max: 200 },
      { key: 'signal', label: 'シグナル', type: 'number', default: 9, min: 1, max: 50 },
    ],
    compute: computeMACD,
  },
  {
    id: 'stochastic',
    name: 'ストキャスティクス',
    category: 'oscillator',
    defaultEnabled: false,
    params: [
      { key: 'k', label: '%K', type: 'number', default: 14, min: 1, max: 100 },
      { key: 'd', label: '%D', type: 'number', default: 3, min: 1, max: 50 },
    ],
    compute: computeStochastic,
  },
]

export function getDefaultParams(def: IndicatorDefinition): Record<string, number | string> {
  return Object.fromEntries(def.params.map((p) => [p.key, p.default]))
}

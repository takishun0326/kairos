import type { OHLCData, SeriesPoint } from '@/data/types'

export type AnnotationType = 'support' | 'resistance' | 'trendline' | 'entry' | 'exit'

export interface AIAnnotation {
  id: string
  type: AnnotationType
  points: { time: string; value: number }[]
  confidence: number   // 0-1
  reason: string
  indicators: string[]
  enabled: boolean
}

export interface AIAnalysisRequest {
  symbol: string
  ohlc: OHLCData[]
  indicators: Record<string, SeriesPoint[]>
  userQuestion?: string
}

export interface AIAnalysisResult {
  annotations: AIAnnotation[]
  summary?: string
}

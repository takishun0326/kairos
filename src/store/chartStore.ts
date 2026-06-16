import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { OHLCData, Timeframe } from '@/data/types'
import type { AIAnnotation } from '@/ai/types'
import { indicatorRegistry, getDefaultParams } from '@/indicators/registry'

export interface IndicatorState {
  enabled: boolean
  params: Record<string, number | string>
}

function buildDefaults(): Record<string, IndicatorState> {
  return Object.fromEntries(
    indicatorRegistry.map((def) => [
      def.id,
      { enabled: def.defaultEnabled, params: getDefaultParams(def) },
    ])
  )
}

interface ChartState {
  symbol: string
  timeframe: Timeframe
  ohlc: OHLCData[]
  loading: boolean
  error: string | null
  isDemo: boolean
  indicators: Record<string, IndicatorState>
  annotations: AIAnnotation[]

  setSymbol: (s: string) => void
  setTimeframe: (t: Timeframe) => void
  setOHLC: (data: OHLCData[]) => void
  setLoading: (v: boolean) => void
  setError: (e: string | null) => void
  setDemoMode: (v: boolean) => void
  setIndicatorEnabled: (id: string, enabled: boolean) => void
  setIndicatorParam: (id: string, key: string, value: number | string) => void
  setAnnotations: (a: AIAnnotation[]) => void
  toggleAnnotation: (id: string) => void
  dismissAnnotation: (id: string) => void
}

export const useChartStore = create<ChartState>()(
  persist(
    (set) => ({
      symbol: '7203.T',
      timeframe: '1d',
      ohlc: [],
      loading: false,
      error: null,
      isDemo: false,
      indicators: buildDefaults(),
      annotations: [],

      setSymbol: (symbol) => set({ symbol }),
      setTimeframe: (timeframe) => set({ timeframe }),
      setOHLC: (ohlc) => set({ ohlc }),
      setLoading: (loading) => set({ loading }),
      setError: (error) => set({ error }),
      setDemoMode: (isDemo) => set({ isDemo }),

      setIndicatorEnabled: (id, enabled) =>
        set((s) => ({
          indicators: {
            ...s.indicators,
            [id]: { ...s.indicators[id], enabled },
          },
        })),

      setIndicatorParam: (id, key, value) =>
        set((s) => ({
          indicators: {
            ...s.indicators,
            [id]: {
              ...s.indicators[id],
              params: { ...s.indicators[id].params, [key]: value },
            },
          },
        })),

      setAnnotations: (annotations) => set({ annotations }),

      toggleAnnotation: (id) =>
        set((s) => ({
          annotations: s.annotations.map((a) =>
            a.id === id ? { ...a, enabled: !a.enabled } : a
          ),
        })),

      dismissAnnotation: (id) =>
        set((s) => ({
          annotations: s.annotations.filter((a) => a.id !== id),
        })),
    }),
    {
      name: 'kairos-settings',
      partialize: (s) => ({
        symbol: s.symbol,
        timeframe: s.timeframe,
        indicators: s.indicators,
      }),
    }
  )
)

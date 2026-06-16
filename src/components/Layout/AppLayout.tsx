import { useState, useCallback, useRef } from 'react'
import type { IChartApi } from 'lightweight-charts'
import { SymbolSearch } from '@/components/Toolbar/SymbolSearch'
import { TimeframeSelector } from '@/components/Toolbar/TimeframeSelector'
import { CandlestickChart } from '@/components/Chart/CandlestickChart'
import { RSIChart } from '@/components/SubChart/RSIChart'
import { MACDChart } from '@/components/SubChart/MACDChart'
import { StochasticChart } from '@/components/SubChart/StochasticChart'
import { AIPanel } from '@/components/AIPanel/AIPanel'
import { IndicatorSettings } from '@/components/Settings/IndicatorSettings'
import { useChartStore } from '@/store/chartStore'
import { useOHLC } from '@/hooks/useOHLC'

export function AppLayout() {
  useOHLC()

  const { error, indicators, isDemo } = useChartStore()
  const [showSettings, setShowSettings] = useState(false)

  const chartsRef = useRef<IChartApi[]>([])
  const registerChart = useCallback((chart: IChartApi) => {
    chartsRef.current.push(chart)
    chart.timeScale().subscribeVisibleLogicalRangeChange((range) => {
      if (!range) return
      for (const c of chartsRef.current) {
        if (c === chart) continue
        c.timeScale().setVisibleLogicalRange(range)
      }
    })
    return () => {
      chartsRef.current = chartsRef.current.filter((c) => c !== chart)
    }
  }, [])

  const rsiEnabled = indicators['rsi']?.enabled
  const macdEnabled = indicators['macd']?.enabled
  const stochEnabled = indicators['stochastic']?.enabled

  const subChartCount = [rsiEnabled, macdEnabled, stochEnabled].filter(Boolean).length
  const mainH = subChartCount === 0 ? 560 : subChartCount === 1 ? 480 : 380
  const subH = 100

  return (
    <div className="flex flex-col h-screen bg-void overflow-hidden">
      {/* デモモードバナー */}
      {isDemo && (
        <div className="bg-amberDim/40 border-b border-amber/30 px-4 py-1.5 flex items-center gap-2 shrink-0">
          <span className="text-amber text-xs font-mono">DEMO</span>
          <span className="text-textSec text-xs font-sans">
            Yahoo Finance APIのレート制限中 — デモデータを表示しています。しばらく待ってからリロードすると実データに切り替わります。
          </span>
        </div>
      )}

      <div className="flex flex-1 min-h-0">
        {/* チャートエリア 70% */}
        <div className="flex flex-col flex-1 min-w-0" style={{ width: '70%' }}>
          {/* ツールバー */}
          <div className="flex items-center gap-3 px-3 py-2 border-b border-border bg-surface shrink-0 flex-wrap">
            <SymbolSearch />
            <TimeframeSelector />
            <button
              onClick={() => setShowSettings(true)}
              className="
                text-xs px-3 py-1 rounded border border-border
                text-textSec hover:text-amber hover:border-amber/50
                transition-colors font-sans
              "
            >
              インジケータ ▼
            </button>
            {error && (
              <span className="text-xs text-candleDn font-sans">{error}</span>
            )}
          </div>

          {/* チャート群 */}
          <div className="flex-1 overflow-hidden flex flex-col">
            <CandlestickChart onRegister={registerChart} height={mainH} />
            {rsiEnabled && <RSIChart onRegister={registerChart} height={subH} />}
            {macdEnabled && <MACDChart onRegister={registerChart} height={subH} showTimeAxis={!stochEnabled} />}
            {stochEnabled && <StochasticChart onRegister={registerChart} height={subH} />}
          </div>
        </div>

        {/* AIパネル 30% */}
        <div className="shrink-0 overflow-hidden" style={{ width: '30%' }}>
          <AIPanel />
        </div>
      </div>

      {showSettings && <IndicatorSettings onClose={() => setShowSettings(false)} />}
    </div>
  )
}

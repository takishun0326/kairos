import { useChartStore } from '@/store/chartStore'
import type { Timeframe } from '@/data/types'

const OPTIONS: { value: Timeframe; label: string }[] = [
  { value: '1d', label: '日足' },
  { value: '1wk', label: '週足' },
  { value: '1mo', label: '月足' },
]

export function TimeframeSelector() {
  const { timeframe, setTimeframe } = useChartStore()

  return (
    <div className="flex items-center border border-border rounded overflow-hidden">
      {OPTIONS.map((o) => (
        <button
          key={o.value}
          onClick={() => setTimeframe(o.value)}
          className={`
            px-3 py-1 text-xs font-sans transition-colors
            ${timeframe === o.value
              ? 'bg-amber text-void font-medium'
              : 'text-textSec hover:text-textPri hover:bg-elevated'
            }
          `}
          aria-pressed={timeframe === o.value}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

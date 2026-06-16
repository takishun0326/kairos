import type { IndicatorParam } from '@/indicators/registry'
import { useChartStore } from '@/store/chartStore'

interface Props {
  indicatorId: string
  param: IndicatorParam
  value: number | string
}

export function ParameterInput({ indicatorId, param, value }: Props) {
  const { setIndicatorParam } = useChartStore()

  if (param.type === 'select') {
    return (
      <div className="flex items-center gap-2">
        <label className="text-xs text-textSec font-sans w-16 shrink-0">{param.label}</label>
        <select
          value={String(value)}
          onChange={(e) => setIndicatorParam(indicatorId, param.key, e.target.value)}
          className="
            bg-elevated border border-border text-textPri font-mono text-xs
            px-2 py-0.5 rounded flex-1
          "
        >
          {param.options?.map((o) => <option key={o} value={o}>{o}</option>)}
        </select>
      </div>
    )
  }

  return (
    <div className="flex items-center gap-2">
      <label className="text-xs text-textSec font-sans w-16 shrink-0">{param.label}</label>
      <input
        type="number"
        value={Number(value)}
        min={param.min}
        max={param.max}
        onChange={(e) => {
          const n = Number(e.target.value)
          if (!isNaN(n)) setIndicatorParam(indicatorId, param.key, n)
        }}
        className="
          bg-elevated border border-border text-textPri font-mono text-xs
          px-2 py-0.5 rounded w-16 text-right
          focus:outline-none focus:border-amber
        "
      />
    </div>
  )
}

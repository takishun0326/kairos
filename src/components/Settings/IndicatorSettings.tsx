import { useState } from 'react'
import { indicatorRegistry } from '@/indicators/registry'
import { useChartStore } from '@/store/chartStore'
import { ParameterInput } from './ParameterInput'

interface Props {
  onClose: () => void
}

export function IndicatorSettings({ onClose }: Props) {
  const { indicators, setIndicatorEnabled } = useChartStore()
  const [expanded, setExpanded] = useState<string | null>(null)

  const overlays = indicatorRegistry.filter((d) => d.category === 'overlay')
  const oscillators = indicatorRegistry.filter((d) => d.category === 'oscillator')

  const Section = ({ title, defs }: { title: string; defs: typeof overlays }) => (
    <div className="mb-4">
      <p className="text-xs text-textMute font-sans mb-2 uppercase tracking-wider">{title}</p>
      {defs.map((def) => {
        const state = indicators[def.id]
        const isExpanded = expanded === def.id
        return (
          <div key={def.id} className="border border-border rounded mb-1 overflow-hidden">
            <div className="flex items-center gap-2 px-3 py-2">
              <button
                onClick={() => setIndicatorEnabled(def.id, !state?.enabled)}
                className={`
                  w-8 h-4 rounded-full transition-colors relative shrink-0
                  ${state?.enabled ? 'bg-amber' : 'bg-borderMid'}
                `}
                role="switch"
                aria-checked={state?.enabled}
              >
                <span
                  className={`
                    absolute top-0.5 w-3 h-3 rounded-full bg-void transition-transform
                    ${state?.enabled ? 'translate-x-4' : 'translate-x-0.5'}
                  `}
                />
              </button>
              <span className="text-xs font-sans text-textPri flex-1">{def.name}</span>
              {def.params.length > 0 && (
                <button
                  onClick={() => setExpanded(isExpanded ? null : def.id)}
                  className="text-xs text-textMute hover:text-amber transition-colors"
                >
                  {isExpanded ? '▲' : '▼'}
                </button>
              )}
            </div>
            {isExpanded && state?.enabled && (
              <div className="px-3 py-2 border-t border-border bg-elevated space-y-1.5">
                {def.params.map((p) => (
                  <ParameterInput
                    key={p.key}
                    indicatorId={def.id}
                    param={p}
                    value={state.params[p.key] ?? p.default}
                  />
                ))}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 px-4" onClick={onClose}>
      <div
        className="bg-surface border border-border rounded-lg w-80 max-h-[70vh] overflow-y-auto shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-border sticky top-0 bg-surface z-10">
          <span className="text-sm font-sans font-medium text-textPri">インジケータ設定</span>
          <button onClick={onClose} className="text-textMute hover:text-textPri text-lg leading-none">×</button>
        </div>
        <div className="p-4">
          <Section title="オーバーレイ" defs={overlays} />
          <Section title="オシレーター" defs={oscillators} />
        </div>
      </div>
    </div>
  )
}

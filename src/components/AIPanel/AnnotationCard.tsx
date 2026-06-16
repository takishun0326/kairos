import { useChartStore } from '@/store/chartStore'
import type { AIAnnotation } from '@/ai/types'

const TYPE_META = {
  support:    { icon: '▐', label: 'サポート',    color: '#4a9eff', bgColor: 'bg-aiSupp/10', borderColor: 'border-aiSupp/30' },
  resistance: { icon: '▐', label: 'レジスタンス', color: '#ff6b6b', bgColor: 'bg-aiRes/10', borderColor: 'border-aiRes/30' },
  trendline:  { icon: '╱', label: 'トレンド',    color: '#d4891a', bgColor: 'bg-amber/10', borderColor: 'border-amber/30' },
  entry:      { icon: '▲', label: 'エントリー',  color: '#52c97a', bgColor: 'bg-aiEntry/10', borderColor: 'border-aiEntry/30' },
  exit:       { icon: '▼', label: '出口',        color: '#9b7ecb', bgColor: 'bg-purple-400/10', borderColor: 'border-purple-400/30' },
}

const SEGMENTS = 8

function ConfidenceBar({ value, color }: { value: number; color: string }) {
  const filled = Math.round(value * SEGMENTS)
  return (
    <div className="flex flex-col gap-1">
      <div className="confidence-bar">
        {Array.from({ length: SEGMENTS }).map((_, i) => (
          <div
            key={i}
            className="confidence-segment"
            style={{
              background: i < filled ? color : '#253040',
              opacity: i < filled ? 1 - (i / SEGMENTS) * 0.3 : 1,
            }}
          />
        ))}
      </div>
      <span className="font-mono text-xs text-textMute">
        {Math.round(value * 100)}%
      </span>
    </div>
  )
}

interface Props {
  annotation: AIAnnotation
}

export function AnnotationCard({ annotation: ann }: Props) {
  const { toggleAnnotation, dismissAnnotation } = useChartStore()
  const meta = TYPE_META[ann.type]
  const priceVal = ann.points[0]?.value

  return (
    <div className={`
      border rounded p-3 mb-2 transition-all
      ${meta.bgColor} ${meta.borderColor}
      ${!ann.enabled ? 'opacity-50' : ''}
    `}>
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="flex items-center gap-1.5">
          <span className="text-base leading-none" style={{ color: meta.color }}>{meta.icon}</span>
          <span className="text-xs font-sans font-medium text-textPri">{meta.label}</span>
        </div>
        <span className="font-mono text-xs text-textSec shrink-0">
          {priceVal != null ? `¥${priceVal.toLocaleString()}` : ann.points[0]?.time}
        </span>
      </div>

      <ConfidenceBar value={ann.confidence} color={meta.color} />

      <p className="text-xs text-textSec mt-2 leading-relaxed">{ann.reason}</p>

      {ann.indicators.length > 0 && (
        <div className="flex gap-1 mt-2 flex-wrap">
          {ann.indicators.map((ind) => (
            <span key={ind} className="text-xs px-1.5 py-0.5 bg-border rounded font-mono text-textMute">
              {ind}
            </span>
          ))}
        </div>
      )}

      <div className="flex gap-2 mt-3">
        <button
          onClick={() => toggleAnnotation(ann.id)}
          className={`
            flex-1 text-xs py-1 rounded border transition-colors font-sans
            ${ann.enabled
              ? 'border-borderMid text-textSec hover:text-textPri hover:border-amber'
              : 'border-amber/60 text-amber hover:bg-amber/10'
            }
          `}
        >
          {ann.enabled ? '非表示' : '表示'}
        </button>
        <button
          onClick={() => dismissAnnotation(ann.id)}
          className="
            flex-1 text-xs py-1 rounded border border-border
            text-textMute hover:text-candleDn hover:border-candleDn/50
            transition-colors font-sans
          "
        >
          却下
        </button>
      </div>
    </div>
  )
}

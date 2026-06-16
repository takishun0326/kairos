import { useChartStore } from '@/store/chartStore'
import { AnnotationCard } from './AnnotationCard'

export function AIPanel() {
  const { annotations, ohlc, loading, symbol } = useChartStore()
  const latest = ohlc[ohlc.length - 1]

  return (
    <div className="flex flex-col h-full bg-surface border-l border-border overflow-hidden">
      {/* ヘッダー */}
      <div className="px-4 py-3 border-b border-border shrink-0">
        <div className="flex items-center justify-between">
          <span className="text-sm font-sans font-medium text-textPri">AI 提案</span>
          <span className="text-xs text-textMute font-sans">
            powered by Claude
            <span className="ml-1 inline-block w-1.5 h-1.5 rounded-full bg-textMute" title="フェーズ2で有効化" />
          </span>
        </div>
        {latest && (
          <div className="mt-2 flex items-baseline gap-3">
            <span className="font-mono text-sm font-medium text-amber">{symbol}</span>
            <span className="font-mono text-lg text-textPri">
              ¥{latest.close.toLocaleString()}
            </span>
            {ohlc.length >= 2 && (() => {
              const prev = ohlc[ohlc.length - 2].close
              const diff = latest.close - prev
              const pct = (diff / prev * 100).toFixed(2)
              const up = diff >= 0
              return (
                <span className={`font-mono text-xs ${up ? 'text-candleUp' : 'text-candleDn'}`}>
                  {up ? '+' : ''}{diff.toFixed(0)} ({up ? '+' : ''}{pct}%)
                </span>
              )
            })()}
          </div>
        )}
      </div>

      {/* アノテーションリスト */}
      <div className="flex-1 overflow-y-auto px-3 py-3">
        {loading && (
          <div className="flex items-center justify-center h-32 text-textMute text-sm font-sans">
            読み込み中…
          </div>
        )}

        {!loading && annotations.length === 0 && (
          <div className="flex flex-col items-center justify-center h-32 gap-2 text-textMute">
            <span className="text-2xl opacity-40">◈</span>
            <span className="text-xs font-sans">提案がありません</span>
          </div>
        )}

        {!loading && annotations.map((ann) => (
          <AnnotationCard key={ann.id} annotation={ann} />
        ))}
      </div>

      {/* フッター：フェーズ2の予告 */}
      <div className="px-3 py-2 border-t border-border shrink-0">
        <p className="text-xs text-textMute font-sans text-center leading-relaxed">
          フェーズ2でClaude APIによる<br />
          リアルタイム分析を実装予定
        </p>
      </div>
    </div>
  )
}

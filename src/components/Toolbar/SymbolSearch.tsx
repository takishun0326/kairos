import { useState } from 'react'
import { useChartStore } from '@/store/chartStore'

const PRESETS = ['7203.T', '6758.T', '9984.T', '7267.T', '4502.T']

export function SymbolSearch() {
  const { symbol, setSymbol, loading } = useChartStore()
  const [input, setInput] = useState(symbol)

  const submit = (val: string) => {
    const s = val.trim().toUpperCase()
    if (!s) return
    setInput(s)
    setSymbol(s)
  }

  return (
    <div className="flex items-center gap-1">
      <form
        onSubmit={(e) => { e.preventDefault(); submit(input) }}
        className="flex items-center"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onBlur={() => submit(input)}
          className="
            bg-elevated border border-border text-textPri font-mono text-sm
            px-2 py-1 rounded-l w-24 focus:outline-none focus:border-amber
            transition-colors
          "
          placeholder="7203.T"
          aria-label="銘柄コード"
          disabled={loading}
        />
        <button
          type="submit"
          disabled={loading}
          className="
            bg-elevated border border-l-0 border-border text-textSec
            px-2 py-1 rounded-r text-xs hover:text-textPri hover:bg-surface
            transition-colors disabled:opacity-40
          "
        >
          {loading ? '…' : '→'}
        </button>
      </form>

      <div className="hidden sm:flex gap-1 ml-1">
        {PRESETS.map((s) => (
          <button
            key={s}
            onClick={() => { setInput(s); submit(s) }}
            className={`
              text-xs px-2 py-1 rounded border transition-colors font-mono
              ${symbol === s
                ? 'border-amber text-amber bg-amberDim/20'
                : 'border-border text-textMute hover:text-textSec hover:border-borderMid'
              }
            `}
          >
            {s.replace('.T', '')}
          </button>
        ))}
      </div>
    </div>
  )
}

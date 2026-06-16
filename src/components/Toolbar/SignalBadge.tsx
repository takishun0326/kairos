interface Props {
  label: string
  type: 'golden' | 'dead' | 'rsi-ob' | 'rsi-os'
}

const STYLES = {
  golden:  'bg-candleUp/20 text-candleUp border-candleUp/40',
  dead:    'bg-candleDn/20 text-candleDn border-candleDn/40',
  'rsi-ob': 'bg-candleDn/20 text-candleDn border-candleDn/40',
  'rsi-os': 'bg-aiSupp/20 text-aiSupp border-aiSupp/40',
}

export function SignalBadge({ label, type }: Props) {
  return (
    <span className={`text-xs px-2 py-0.5 rounded border font-mono ${STYLES[type]}`}>
      {label}
    </span>
  )
}

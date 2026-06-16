/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        void:      '#0d0f14',
        surface:   '#131820',
        elevated:  '#1a2030',
        border:    '#1e2633',
        borderMid: '#253040',
        textPri:   '#e8ecf4',
        textSec:   '#6b7a96',
        textMute:  '#3d4a62',
        amber:     '#d4891a',
        amberDim:  '#8a5a11',
        candleUp:  '#26a269',
        candleDn:  '#e05252',
        aiSupp:    '#4a9eff',
        aiRes:     '#ff6b6b',
        aiEntry:   '#52c97a',
      },
      fontFamily: {
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
        sans: ['"Noto Sans JP"', 'ui-sans-serif', 'system-ui'],
      },
    },
  },
  plugins: [],
}

import { buildBarChart } from '@/admin/lib/charts'

export default function BarChart({
  values,
  labels,
  formatValue,
  ariaLabel,
  highlightLastColor = '#D9A520',
}: {
  values: number[]
  labels: string[]
  formatValue: (n: number) => string
  ariaLabel: string
  highlightLastColor?: string
}) {
  const width = 700
  const height = 250
  const padLeft = 56
  const padRight = 10
  const plotTop = 20
  const plotBottom = 220
  const { max, heights } = buildBarChart(values)
  const gap = 14
  const plotWidth = width - padLeft - padRight
  const barWidth = values.length > 0 ? (plotWidth - gap * (values.length - 1)) / values.length : 0
  const gridLines = [0, 1 / 3, 2 / 3, 1].map((f) => ({
    y: Math.round(plotBottom - f * (plotBottom - plotTop)),
    value: Math.round(max * f),
  }))

  return (
    <svg viewBox={`0 0 ${width} ${height}`} width="100%" role="img" aria-label={ariaLabel} style={{ display: 'block' }}>
      {gridLines.map((g) => (
        <g key={g.y}>
          <line x1={padLeft} x2={width - padRight} y1={g.y} y2={g.y} stroke="#EDE5CC" />
          <text x={padLeft - 8} y={g.y + 4} textAnchor="end" fontSize={11} fill="#6B7494" fontFamily="Hind Siliguri">
            {formatValue(g.value)}
          </text>
        </g>
      ))}
      {heights.map((h, i) => {
        const barHeight = Math.max(2, h * (plotBottom - plotTop))
        const x = padLeft + i * (barWidth + gap)
        const y = plotBottom - barHeight
        const isLast = i === heights.length - 1
        return (
          <g key={i}>
            <rect x={x} y={y} width={barWidth} height={barHeight} rx={4} fill={isLast ? highlightLastColor : '#0B1E4A'} />
            <text x={x + barWidth / 2} y={plotBottom + 20} textAnchor="middle" fontSize={11} fill="#6B7494" fontFamily="Hind Siliguri">
              {labels[i]}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

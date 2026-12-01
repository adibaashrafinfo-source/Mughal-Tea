import { buildAreaChart } from '@/admin/lib/charts'

export default function AreaChart({
  values,
  labels,
  formatValue,
  ariaLabel,
}: {
  values: number[]
  labels: string[]
  formatValue: (n: number) => string
  ariaLabel: string
}) {
  const { points, linePath, areaPath, gridLines, plotBottom } = buildAreaChart(values)
  const gradientId = 'mt-area-gradient'

  return (
    <svg viewBox="0 0 640 290" width="100%" role="img" aria-label={ariaLabel} style={{ display: 'block' }}>
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#D9A520" stopOpacity=".38" />
          <stop offset="1" stopColor="#D9A520" stopOpacity="0" />
        </linearGradient>
      </defs>
      {gridLines.map((g) => (
        <g key={g.y}>
          <line x1={52} x2={630} y1={g.y} y2={g.y} stroke="#EDE5CC" strokeWidth={1} />
          <text x={44} y={g.y + 4} textAnchor="end" fontSize={11} fill="#6B7494" fontFamily="Hind Siliguri">
            {formatValue(g.value)}
          </text>
        </g>
      ))}
      <path d={areaPath} fill={`url(#${gradientId})`} />
      <path d={linePath} fill="none" stroke="#0B1E4A" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
      {points.map((p, i) => (
        <g key={i}>
          <circle cx={p.x} cy={p.y} r={5} fill="#fff" stroke="#D9A520" strokeWidth={3} />
          <text x={p.x} y={plotBottom + 20} textAnchor="middle" fontSize={12} fill="#6B7494" fontFamily="Hind Siliguri">
            {labels[i]}
          </text>
        </g>
      ))}
    </svg>
  )
}

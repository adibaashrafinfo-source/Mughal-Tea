import { buildDonutSegments, type DonutSlice } from '@/admin/lib/charts'

export default function DonutChart({ slices, ariaLabel }: { slices: DonutSlice[]; ariaLabel: string }) {
  const segments = buildDonutSegments(slices)

  return (
    <svg viewBox="0 0 120 120" width="124" height="124" role="img" aria-label={ariaLabel} style={{ flex: 'none' }}>
      <circle cx={60} cy={60} r={40} fill="none" stroke="#EDE5CC" strokeWidth={16} />
      {segments.map((seg, i) => (
        <circle
          key={i}
          cx={60}
          cy={60}
          r={40}
          fill="none"
          stroke={seg.color}
          strokeWidth={16}
          strokeDasharray={seg.dasharray}
          strokeDashoffset={seg.dashoffset}
          transform="rotate(-90 60 60)"
        />
      ))}
    </svg>
  )
}

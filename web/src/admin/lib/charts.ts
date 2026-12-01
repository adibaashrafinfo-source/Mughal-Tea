export interface AreaChartPoint {
  x: number
  y: number
}

/** Picks a "nice" axis max (next round number above the data max) so gridlines read cleanly. */
export function niceMax(max: number): number {
  if (max <= 0) return 10
  const magnitude = Math.pow(10, Math.floor(Math.log10(max)))
  const steps = [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]
  for (const step of steps) {
    const candidate = step * magnitude
    if (candidate >= max) return candidate
  }
  return magnitude * 10
}

/** Maps data values onto the 640x290 viewBox used by the dashboard/report area chart. */
export function buildAreaChart(values: number[], width = 640, height = 290, padLeft = 52, padBottom = 28) {
  const max = niceMax(Math.max(...values, 1))
  const plotTop = 16
  const plotBottom = height - padBottom - 6
  const plotWidth = width - padLeft - 10
  const n = values.length
  const points: AreaChartPoint[] = values.map((v, i) => {
    const x = padLeft + (n === 1 ? 0 : (i / (n - 1)) * plotWidth)
    const y = plotBottom - (v / max) * (plotBottom - plotTop)
    return { x: Math.round(x), y: Math.round(y) }
  })
  const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x} ${p.y}`).join(' ')
  const areaPath = `${linePath} L${points[points.length - 1].x} ${plotBottom} L${points[0].x} ${plotBottom} Z`
  const gridLines = [0, 1 / 3, 2 / 3, 1].map((f) => ({
    y: Math.round(plotBottom - f * (plotBottom - plotTop)),
    value: Math.round(max * f),
  }))
  return { points, linePath, areaPath, gridLines, max, plotBottom }
}

export interface DonutSlice {
  value: number
  color: string
}

/** Converts values into stroke-dasharray/offset pairs for a stacked donut (r=40, circumference ≈ 251.3). */
export function buildDonutSegments(slices: DonutSlice[], radius = 40) {
  const circumference = 2 * Math.PI * radius
  const total = slices.reduce((sum, s) => sum + s.value, 0) || 1
  let offsetAccum = 0
  return slices.map((slice) => {
    const length = (slice.value / total) * circumference
    const dasharray = `${length.toFixed(1)} ${(circumference - length).toFixed(1)}`
    const dashoffset = -offsetAccum
    offsetAccum += length
    return {
      ...slice,
      pct: Math.round((slice.value / total) * 100),
      dasharray,
      dashoffset: dashoffset.toFixed(1),
    }
  })
}

/** Scales bar heights (0-1) for a simple bar chart against a nice max. */
export function buildBarChart(values: number[]) {
  const max = niceMax(Math.max(...values, 1))
  return { max, heights: values.map((v) => (max === 0 ? 0 : v / max)) }
}

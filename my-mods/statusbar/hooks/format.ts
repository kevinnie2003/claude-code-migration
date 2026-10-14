// Pure helpers, kept apart from the hooks so tests can import them.

// "claude-opus-5-5[1m]" -> "Opus 5.5 [1m]"
export function prettyModel(id: string): string {
  const m = id.match(/^claude-([a-z]+)-(\d+)(?:-(\d+))?(?:-\d{8})?(\[.+\])?$/)
  if (!m) return id
  const [, family = '', major, minor, suffix] = m
  const name = family.charAt(0).toUpperCase() + family.slice(1)
  return `${name} ${minor ? `${major}.${minor}` : major}${suffix ? ` ${suffix}` : ''}`
}

// Filled and empty cell counts for a percentage, never more than the width.
export function barCells(percent: number, width: number): [filled: number, empty: number] {
  const filled = Math.min(width, Math.max(0, Math.round((percent / 100) * width)))
  return [filled, width - filled]
}

export type Level = 'success' | 'warning' | 'error'

export function level(percent: number): Level {
  return percent >= 80 ? 'error' : percent >= 50 ? 'warning' : 'success'
}

// Time until a reset: "4d 6h", "3h 12m", "12m" ("4d6h" when tight); undefined once past or unknown.
export function untilReset(resetsAt: string | undefined, now: number, isTight = false): string | undefined {
  if (!resetsAt) return undefined
  const minutes = Math.floor((Date.parse(resetsAt) - now) / 60_000)
  if (!(minutes >= 0)) return undefined
  const d = Math.floor(minutes / 1440)
  const h = Math.floor((minutes % 1440) / 60)
  const m = minutes % 60
  const gap = isTight ? '' : ' '
  if (d > 0) return `${d}d${gap}${h}h`
  if (h > 0) return `${h}h${gap}${m}m`
  return `${m}m`
}

// How dense the line is drawn, roomiest first.
export type Density = { barWidth: number; sep: string; isTight: boolean }
export const DENSITIES: readonly Density[] = [
  { barWidth: 10, sep: ' │ ', isTight: false },
  { barWidth: 5, sep: ' │ ', isTight: true },
  { barWidth: 5, sep: ' ', isTight: true },
  { barWidth: 0, sep: ' ', isTight: true },
]

export type Meter = { label: string; percent?: number; resetsAt?: string }

// The text a meter draws, without colors; the band draws the same pieces styled.
export function meterText(meter: Meter, d: Density, now: number): string {
  const bar = d.barWidth > 0 ? ` ${'█'.repeat(d.barWidth)}` : ''
  if (meter.percent === undefined) return `${meter.label}${bar} --`
  const reset = untilReset(meter.resetsAt, now, d.isTight)
  return `${meter.label}${bar} ${Math.round(meter.percent)}%${reset ? ` ↻${d.isTight ? '' : ' '}${reset}` : ''}`
}

// The roomiest density whose whole line fits in `columns`; the densest otherwise.
export function pickDensity(head: string, meters: readonly Meter[], now: number, columns: number): Density {
  const fits = (d: Density) =>
    [head, ...meters.map(m => meterText(m, d, now))].join(d.sep).length <= columns
  return DENSITIES.find(fits) ?? DENSITIES[DENSITIES.length - 1]!
}

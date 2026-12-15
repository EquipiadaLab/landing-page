import type { Act } from './mascot3d'

export interface Spot { x: number; y: number; width: number }
export interface Stop extends Spot {
  act: Act | 'estudio'
  at: number
  before: number
  after: number
  side: -1 | 1
  posters?: { id: string; center: number }[]
  timeline?: boolean
}

export const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v))
export const mix = (a: number, b: number, t: number) => a + (b - a) * t
export function smooth(v: number) {
  const t = clamp(v)
  return t * t * (3 - 2 * t)
}

// The inspection model replaces the travelling one for as long as it is
// in view, even if the reader has already scrolled past its landing point.
export function inspectionBlend(top: number, boardHeight: number, viewportHeight: number) {
  const nav = 70
  const visible = Math.min(viewportHeight, top + boardHeight) - Math.max(nav, top)
  const capacity = Math.max(1, Math.min(viewportHeight - nav, boardHeight))
  return smooth((visible / capacity - .12) / .33)
}

// Allow a pause at each object, keeping a free interval between nearby stops.
// A single scroll coordinate drives the whole flight, including the way back.
export function locate(stops: Stop[], scroll: number) {
  const index = stops.findIndex(s => scroll < s.at)
  if (index <= 0) {
    const end = index === 0 ? stops[0] : stops[stops.length - 1]
    return { from: end, to: end, phase: 0, start: end.at, finish: end.at }
  }
  const from = stops[index - 1]
  const to = stops[index]
  const span = to.at - from.at
  const start = from.at + Math.min(from.after, span * .29)
  const finish = to.at - Math.min(to.before, span * .29)
  return { from, to, phase: clamp((scroll - start) / (finish - start)), start, finish }
}

// Leave the artwork along its edge, cross columns only in the clear band
// between sections, then enter the next illustration from the gutter.
export function traverse(
  from: Stop, to: Stop, phase: number, viewport: number, margin: number,
  crossing: number, line: number, crossingPhase: number, compact: boolean,
): Spot {
  if (phase <= 0) return from
  if (phase >= 1) return to
  const width = clamp(margin * 1.06, 30, 115)
  const inset = Math.max(margin / 2, width * .5)
  const edge = (side: number) => side === 1 ? viewport - inset : inset
  const out = smooth(phase / .23)
  const enter = smooth((phase - .77) / .23)
  const across = from.side !== to.side
  const shift = phase - crossingPhase
  const slide = smooth((shift + .16) / .32)
  const arc = Math.sin(slide * Math.PI)
  const runway = !compact && from.act === 'processo' && to.act === 'bastidores'
  const swoop = runway ? Math.sin(phase * Math.PI) ** 2 : 0
  const gap = to.y - from.y
  const leaveAt = from.y + Math.min(gap * .16, from.width * .45)
  const meetAt = to.y - Math.min(gap * .14, to.width * .37)
  // Stay beside the reader when a note or a chapter expands vertically.
  const rail = mix(mix(leaveAt, clamp(line, leaveAt, meetAt), smooth((phase - .13) / .18)),
    meetAt, smooth((phase - .69) / .18))
  const along = across
    ? mix(crossing - 18 * arc, rail, smooth((Math.abs(shift) - .16) / .1))
    : rail
  // On the same side, spring away from the edge in the empty space
  // between sections. Leave the narrow gutters beside paragraphs alone.
  const spring = across || runway || from.act === to.act ? 0 : smooth(1 - Math.abs(along - crossing) / 86)
  const swing = swoop * Math.min(120, viewport * .09) + spring * Math.min(128, viewport * .24)
  const lane = mix(edge(from.side), edge(to.side), slide) - from.side * swing
  const size = width + (across ? arc * 55 : swoop * 60 + spring * (compact ? 62 : 44))
  const path = (start: number, middle: number, end: number) => mix(mix(start, middle, out), end, enter)
  return {
    x: path(from.x, lane, to.x),
    y: path(from.y, along, to.y),
    width: path(from.width, size, to.width),
  }
}

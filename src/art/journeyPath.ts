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

// Gently accelerate and brake, with a steady pace in the middle. Unlike a
// cubic ease throughout, this keeps a long crossing from peaking at its centre.
export function glide(v: number) {
  const t = clamp(v)
  const ramp = .2
  const end = Math.min(t, 1 - t)
  if (end >= ramp) return (t - ramp * .5) / (1 - ramp)
  const distance = end * end / (2 * ramp * (1 - ramp))
  return t < .5 ? distance : 1 - distance
}

export const travelSpeed = (width: number) => clamp(width * 5.5, 320, 920)

// Limit distance along the path, not the final CSS coordinates. Independent
// x/y easing would cut corners through the copy when the wheel gets ahead.
export function advance(start: number, goal: number, dt: number, point: (at: number) => Spot, origin = point(start)) {
  if (start === goal) return goal
  const budget = travelSpeed(origin.width) * dt
  const fits = (at: number) => {
    const b = point(at)
    // The page itself scrolls vertically, so allow more vertical travel.
    return Math.hypot(b.x - origin.x, (b.y - origin.y) * .4, b.width - origin.width) <= budget
  }
  if (fits(goal)) return goal
  let near = start, far = goal
  for (let i = 0; i < 9; i++) {
    const mid = (near + far) * .5
    if (fits(mid)) near = mid
    else far = mid
  }
  return near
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
  const start = from.at + Math.min(from.after, span * .22)
  const finish = to.at - Math.min(to.before, span * .22)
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
  const width = clamp(margin * (compact ? 1.13 : 1.18), 26, 136)
  // On ultra-wide screens the guides hug the content, not the window edges.
  const inset = Math.max(margin - width * .5, width * .5)
  const edge = (side: number) => side === 1 ? viewport - inset : inset
  // A row of covers has clear space above it. Leave through the end nearest
  // the next stage instead of doubling back to the entrance and crossing again.
  const side = from.posters && from.posters.length > 1 ? to.side : from.side
  const across = side !== to.side
  const centre = clamp(crossingPhase, .31, .69)
  const half = Math.min(.23, Math.min(centre, 1 - centre) - .14)
  const out = smooth(phase / (across ? Math.min(.23, centre - half) : .31))
  const enter = smooth(1 - (1 - phase) / (across ? Math.min(.23, 1 - centre - half) : .31))
  const shift = phase - centre
  const slide = glide(.5 + shift / (2 * half))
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
    ? mix(crossing - 12 * arc, rail, smooth((Math.abs(shift) - half) / .125))
    : rail
  // On the same side, spring away from the edge in the empty space
  // between sections. Leave the narrow gutters beside paragraphs alone.
  const spring = across || runway || from.act === to.act ? 0 : smooth(1 - Math.abs(along - crossing) / 118)
  const swing = swoop * Math.min(72, viewport * .06) + spring * (compact ? 82 : 44)
  const lane = mix(edge(side), edge(to.side), slide) - side * swing
  const size = width + (across ? arc * (compact ? 66 : 72) : swoop * 44 + spring * (compact ? 62 : 30))
  // Clear the card titles horizontally before descending past the captions.
  const descend = from.posters && !across ? smooth((phase - .24) / .19) : out
  const arrive = to.posters && !across ? smooth((phase - .57) / .19) : enter
  const path = (start: number, middle: number, end: number) => mix(mix(start, middle, out), end, enter)
  return {
    x: path(from.x, lane, to.x),
    y: mix(mix(from.y, along, descend), to.y, arrive),
    width: path(from.width, size, to.width),
  }
}

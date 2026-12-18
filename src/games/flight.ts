export const routes = [
  { speed: 174, width: 134, range: 0, frequency: 0 },
  { speed: 210, width: 116, range: 76, frequency: 1.1 },
  { speed: 248, width: 102, range: 116, frequency: 1.4 },
]

export const fallTime = .78
export const rim = 258
const releaseY = 101

type Letter = { start: number; x: number; vx: number }
export interface Flight {
  route: number
  time: number
  attempts: number
  letter?: Letter
  result?: 'hit' | 'miss' | 'won'
}

export function startFlight(): Flight {
  return { route: 0, time: 0, attempts: 0 }
}

// Positions share the artwork's 640 × 340 space. Time is in seconds.
export function planeAt(route: number, time: number) {
  const { speed } = routes[route]
  const angle = time * speed / 242
  return { x: 320 - 242 * Math.cos(angle), vx: speed * Math.sin(angle) }
}

export function mailboxAt(route: number, time: number) {
  const { range, frequency } = routes[route]
  return 320 + range * Math.sin(time * frequency)
}

export function aim(route: number, time: number): Letter {
  const { x, vx } = planeAt(route, time)
  return { start: time, x, vx: vx * .38 }
}

export function letterAt(letter: Letter, time: number) {
  const elapsed = time - letter.start
  return {
    x: letter.x + elapsed * letter.vx,
    y: releaseY + (rim - releaseY) * (elapsed / fallTime) ** 2,
  }
}

export function dropLetter(state: Flight): Flight {
  if (state.letter) return state
  return { ...state, attempts: state.attempts + 1, letter: aim(state.route, state.time) }
}

export function advanceFlight(state: Flight, seconds: number): Flight {
  if (state.result === 'won') return state
  const { letter, route, result, attempts } = state
  const time = state.time + seconds
  if (!letter) return { ...state, time }
  // Evaluate the exact crossing of the rim, even when a frame lands just past it.
  const crossing = letter.start + fallTime
  if (!result && time >= crossing) {
    const offset = letterAt(letter, crossing).x - mailboxAt(route, crossing)
    const hit = Math.abs(offset) <= routes[route].width / 2
    return { ...state, time, result: !hit ? 'miss' : route === routes.length - 1 ? 'won' : 'hit' }
  }
  if (result && time >= crossing + .68) {
    return { route: result === 'hit' ? route + 1 : route, time: result === 'hit' ? 0 : time, attempts }
  }
  return { ...state, time }
}

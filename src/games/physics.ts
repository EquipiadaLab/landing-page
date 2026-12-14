export const DURATION = 30
export const FLOOR = 231
export const PLAYER_X = 106

export interface Item {
  x: number
  y: number
  kind: 'calendar' | 'star'
}

export function newRun() {
  return {
    height: 0,
    velocity: 0,
    jumps: 0,
    elapsed: 0,
    distance: 0,
    stars: 0,
    items: [{ x: 760, y: 0, kind: 'calendar' }] as Item[],
  }
}

export type Run = ReturnType<typeof newRun>
export const score = (run: Run) => Math.floor(run.elapsed * 10) + run.stars * 25

export function jump(run: Run) {
  if (run.jumps >= 2) return false
  run.velocity = run.jumps ? 550 : 635
  run.jumps++
  return true
}

// Positions are in SVG units. Consume small time steps to avoid tunneling on slow displays.
export function advance(run: Run, seconds: number, random = Math.random) {
  let remaining = seconds
  while (remaining > 0) {
    const dt = Math.min(remaining, 1 / 90)
    remaining -= dt
    run.elapsed = Math.min(run.elapsed + dt, DURATION)
    if (run.elapsed >= DURATION) return 'win'
    const speed = 305 + run.elapsed * 6.5
    const delta = speed * dt
    run.distance += delta
    run.velocity -= 1630 * dt
    run.height = Math.max(0, Math.min(168, run.height + run.velocity * dt))
    if (run.height === 168) run.velocity = 0
    if (run.height === 0) {
      run.velocity = 0
      run.jumps = 0
    }

    for (const item of run.items) {
      item.x -= delta
      const dx = Math.abs(item.x - PLAYER_X)
      if (item.kind === 'calendar' && dx < 38 && run.height < 44) return 'lost'
      if (item.kind === 'star' && dx < 39 && Math.abs(run.height + 30 - item.y) < 40) {
        run.stars++
        item.x = -100
      }
    }
    run.items = run.items.filter(item => item.x > -55)
    const last = run.items[run.items.length - 1]
    if (!last || last.x < 760) {
      const gap = Math.max(335, speed * (.91 + random() * .55))
      const x = (last?.x ?? 560) + gap
      run.items.push(
        { kind: 'star', x: x - gap * .5, y: random() > .6 ? 173 : 110 },
        { kind: 'calendar', x, y: 0 },
      )
    }
  }
  return 'running'
}

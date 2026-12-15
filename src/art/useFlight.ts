import { useEffect, useRef, type RefObject } from 'react'
import type { MotionValue } from 'framer-motion'
import type { Gaze } from './Mascot'
import type { mountActor } from './mascot3d'
import { createJourney } from './journey'

const clamp = (value: number) => Math.max(0, Math.min(1, value))
function smooth(value: number) {
  const t = clamp(value)
  return t * t * (3 - 2 * t)
}

// Two Hermite curves with a shared velocity where the mascot passes the strip.
// Matching their tangents avoids a change in speed at the section boundary.
function altitude(t: number, passage: number, crossing: number, distance: number) {
  const speed = Math.min(crossing / passage, (distance - crossing) / (1 - passage)) * 1.6
  if (t < passage) {
    const u = t / passage
    return crossing * smooth(u) - speed * passage * u * u * (1 - u)
  }
  const u = (t - passage) / (1 - passage)
  return crossing + (distance - crossing) * smooth(u) + speed * (1 - passage) * u * (1 - u) ** 2
}

// The drawing, the 3D camera and the landing marker share an aspect ratio. Move
// their common frame in page coordinates so the flight also works in reverse.
export function useFlight(
  button: RefObject<HTMLButtonElement | null>,
  gaze: Gaze,
  pose: MotionValue<number | null>,
  reduced: boolean,
) {
  const flight = useRef<HTMLSpanElement>(null)
  const surface = useRef<HTMLCanvasElement>(null)
  const { x, y } = gaze

  useEffect(() => {
    const start = button.current
    const unit = flight.current
    const canvas = surface.current
    const target = document.querySelector<HTMLElement>('.landing-spot')
    const hero = document.getElementById('inicio')
    const studio = document.getElementById('estudio')
    const strip = hero?.querySelector<HTMLElement>('.marquee')
    if (!start || !target || !unit || !canvas || !hero || !studio || !strip) return
    let model: ReturnType<typeof mountActor>
    let disposed = false
    let journey: ReturnType<typeof createJourney> | undefined
    let sx = 0, sy = 0, baseWidth = 1
    let suspended = false
    let frame = 0
    let previous = 0
    let lastScroll = 0
    let desired = 0
    let t = 0
    let dirty = true
    let startAt = 0
    let span = 1
    let dx = 0
    let dy = 0
    let crossing = 0
    let scale = 1
    let stacked = false

    const queue = () => {
      if (!frame && model && !suspended && !document.hidden) frame = requestAnimationFrame(update)
    }
    const scroll = () => {
      lastScroll = performance.now()
      const next = reduced ? 1 : clamp((window.scrollY - startAt) / span)
      if (!dirty && next === desired) return
      desired = next
      queue()
    }
    const measure = () => {
      const a = start.getBoundingClientRect()
      const b = target.getBoundingClientRect()
      const edge = strip.getBoundingClientRect()
      const top = studio.getBoundingClientRect().top + window.scrollY
      sx = a.left + a.width / 2
      sy = a.top + a.height / 2
      dx = b.left + b.width / 2 - sx
      dy = b.top + b.height / 2 - sy
      crossing = edge.top + edge.height / 2 - sy
      baseWidth = Math.max(1, start.offsetWidth)
      scale = b.width / baseWidth
      stacked = window.innerWidth <= 760
      // A small phone may have the whole illustration below the initial fold.
      startAt = Math.max(0, sy + window.scrollY - window.innerHeight * (stacked ? .6 : .75))
      span = Math.max(1, top - startAt - 74)
      sy += window.scrollY
      journey?.resize({ x: sx + dx, y: sy + dy, width: b.width }, startAt + span)
      dirty = true
      scroll()
    }

    const update = (now: number) => {
      frame = 0
      if (!model || disposed || document.hidden || suspended) return
      // Time spent parked at the top must not advance the first moving frame.
      const dt = previous ? Math.min(.05, (now - previous) / 1000) : 1 / 60
      const moving = Math.abs(desired - t) > .00025
      const idle = now - lastScroll > 620 && !journey?.reacting(now)
      if (previous && idle && !moving && !dirty && dt < 1 / 48) return queue()
      previous = now
      t = moving ? t + (desired - t) * (1 - Math.exp(-dt * 19)) : desired
      if (moving || dirty) {
        const reveal = smooth((t - .035) / .21)
        const lateral = smooth((t - .245) / (stacked ? .55 : .34))
        const vertical = altitude(t, stacked ? .53 : .51, crossing, dy)
        const size = 1 + (scale - 1) * smooth((t - .11) / .45)
        const transform = 'translate3d(' + dx * lateral + 'px,' + vertical + 'px,0) scale(' + size + ')'
        if (reduced) {
          canvas.style.transform = transform
        } else {
          // Keep the inked pose in sync with the camera, even on short phones
          // where the user has to scroll just to see the original drawing.
          pose.set(.4 * t)
          unit.style.transform = transform
          unit.style.setProperty('--scan', (reveal * 124 - 12) + '%')
          unit.style.setProperty('--backing', String(1 - smooth((t - .36) / .42)))
          unit.style.setProperty('--note', String(1 - smooth(t / .12)))
          unit.style.setProperty('--hit', t < .46 ? 'auto' : 'none')
        }
        const phase = reduced ? 'still' : reveal === 0 ? 'ink' : reveal === 1 ? 'volume' : 'scan'
        if (unit.dataset.phase !== phase) unit.dataset.phase = phase
        dirty = moving
      }
      if (t <= .035) {
        if (moving) queue()
        else previous = 0
        return
      }
      const shades = Boolean(start.closest('.rockstar'))
      if (journey && t === 1) {
        const { spot, cue, x: lookX, y: lookY } = journey.sample(window.scrollY, now, dt)
        const transform = 'translate3d(' + (spot.x - sx) + 'px,' + (spot.y - sy) + 'px,0) scale(' + spot.width / baseWidth + ')'
        if (unit.style.transform !== transform) unit.style.transform = transform
        if (spot.width > 1) model.draw(now * .001, 1, lookX, lookY, shades, cue)
      } else {
        const follow = smooth((t - .22) / .48)
        const look = x.get() * (1 - follow) - .78 * follow
        model.draw(reduced ? 0 : now * .001, t, look, y.get() * (1 - follow) - .45 * follow, shades)
      }
      if (!reduced) queue()
    }

    const resize = new ResizeObserver(measure)
    resize.observe(hero)
    resize.observe(studio)
    resize.observe(start)
    resize.observe(target)
    const app = start.closest('main')?.parentElement
    const dialog = new MutationObserver(() => {
      const paused = suspended
      suspended = !!app?.querySelector('dialog')
      if (paused && !suspended) queue()
    })
    if (app) dialog.observe(app, { childList: true })
    const onVisibility = () => { dirty = true; queue() }
    const cleanup = () => {
      disposed = true
      resize.disconnect()
      dialog.disconnect()
      journey?.dispose()
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('resize', measure)
      window.removeEventListener('scroll', scroll)
      cancelAnimationFrame(frame)
      model?.dispose()
      model = undefined
      pose.set(null)
      unit.removeAttribute('data-phase')
      unit.removeAttribute('style')
      canvas.removeAttribute('style')
    }
    canvas.addEventListener('webglcontextlost', cleanup)
    document.addEventListener('visibilitychange', onVisibility)
    window.addEventListener('resize', measure)
    window.addEventListener('scroll', scroll, { passive: true })

    async function setup() {
      const { mountActor } = await import('./mascot3d')
      if (disposed) return
      model = mountActor(canvas!)
      if (!model) return cleanup()
      if (!reduced) {
        journey = createJourney()
        for (const el of document.querySelectorAll('.section, .contact, .comparison, .prints, .model-stage, .letter, .timeline')) resize.observe(el)
      }
      measure()
      t = desired
      // Compile the materials off the critical scroll path, before the wipe starts.
      model.draw(0, 0, 0, 0, false)
      queue()
    }
    setup().catch(cleanup)
    return () => {
      canvas.removeEventListener('webglcontextlost', cleanup)
      cleanup()
    }
  }, [button, reduced, x, y, pose])

  return { flight, surface }
}

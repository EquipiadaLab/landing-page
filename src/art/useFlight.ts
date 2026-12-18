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
  const speed = Math.min(crossing / passage, (distance - crossing) / (1 - passage)) * 1.3
  if (t < passage) {
    const u = t / passage
    return crossing * smooth(u) - speed * passage * u * u * (1 - u)
  }
  const u = (t - passage) / (1 - passage)
  return crossing + (distance - crossing) * smooth(u) + speed * (1 - passage) * u * (1 - u) ** 2
}

// Keep a single 3D actor from the close-up to the last stop below the fold.
export function useFlight(
  button: RefObject<HTMLButtonElement | null>,
  gaze: Gaze,
  hover: MotionValue<number>,
  reduced: boolean,
) {
  const flight = useRef<HTMLSpanElement>(null)
  const surface = useRef<HTMLCanvasElement>(null)
  const poster = useRef<HTMLCanvasElement>(null)
  const { x, y } = gaze

  useEffect(() => {
    const start = button.current
    const unit = flight.current
    const canvas = surface.current
    const still = poster.current
    const target = document.querySelector<HTMLElement>('.landing-spot')
    const hero = document.getElementById('inicio')
    const studio = document.getElementById('estudio')
    const strip = hero?.querySelector<HTMLElement>('.marquee')
    if (!start || !target || !unit || !canvas || !still || !hero || !studio || !strip) return
    let model: ReturnType<typeof mountActor> | undefined
    let disposed = false
    let journey: ReturnType<typeof createJourney> | undefined
    let sx = 0, sy = 0, baseWidth = 1
    let suspended = false
    let frame = 0
    let previous = 0
    let elapsed = 0
    let lastScroll = 0
    let desired = 0
    let t = 0
    let dirty = true
    let startAt = 0
    let span = 1
    let dx = 0
    let dy = 0
    let crossing = 0
    let portraitOffset = 0
    let scale = 1
    let stacked = false
    let flat = false

    const queue = () => {
      if (!frame && model && !disposed && !suspended && !document.hidden) frame = requestAnimationFrame(update)
    }
    const scroll = () => {
      lastScroll = performance.now()
      const next = reduced || flat ? 0 : clamp((window.scrollY - startAt) / span)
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
      baseWidth = Math.max(1, a.width)
      // Allow for the ribbon's tilt and tall tablet layouts. At rest the
      // ankles stay below the ribbon even at the top of the floating cycle.
      const ribbon = crossing - (sx - window.innerWidth / 2) * .0384
      portraitOffset = Math.max(0, ribbon - baseWidth * .54)
      start.style.setProperty('--portrait', portraitOffset + 'px')
      scale = b.width / baseWidth
      stacked = window.innerWidth <= 760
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
      const dt = previous ? Math.min(.05, (now - previous) / 1000) : 1 / 60
      const moving = Math.abs(desired - t) > .00025
      const idle = now - lastScroll > 620 && !journey?.reacting(now)
      if (previous && idle && t === 1 && !moving && !dirty && dt < 1 / 48) return queue()
      previous = now
      if (!reduced) elapsed += dt
      // Limit the initial dolly even when a trackpad delivers a full screen in one event.
      const delta = (desired - t) * (1 - Math.exp(-dt * 10))
      const returning = t === 1 && desired < 1 && journey && !journey.atStudio()
      if (desired === 1 && window.scrollY > sy + dy + baseWidth * scale) t = 1
      else if (!returning) t = moving ? t + Math.max(-dt * 1.18, Math.min(dt * 1.18, delta)) : desired
      if ((moving && !returning) || dirty) {
        const lateral = smooth((t - .16) / (stacked ? .68 : .58))
        const lift = smooth(t / .26) * (1 - smooth((t - .28) / .37))
        const vertical = altitude(t, stacked ? .53 : .51, crossing, dy)
          + portraitOffset * (1 - smooth(t / .4)) - baseWidth * .082 * lift
        const size = 1 + (scale - 1) * smooth(t / .56)
        unit.style.transform = 'translate3d(' + dx * lateral + 'px,' + vertical + 'px,0) scale(' + size + ')'
        // His feet start behind the slanted ribbon. Once clear of it, remove the crop.
        const fold = (crossing - vertical - (sx + dx * lateral - window.innerWidth / 2) * .0384) / size
        unit.style.clipPath = t < .285 ? 'inset(-24% -24% calc(50% - ' + fold + 'px))' : 'none'
        start.style.setProperty('--note', String(1 - smooth(t / .15)))
        start.style.setProperty('--backing', String(1 - smooth((t - .03) / .42)))
        start.style.pointerEvents = t < .22 ? '' : 'none'
        unit.dataset.phase = flat ? 'poster' : t > .58 ? 'volume' : 'close'
        dirty = moving
      }
      if (flat) return
      const shades = Boolean(start.closest('.rockstar'))
      if (journey && t === 1) {
        const { spot, cue, x: lookX, y: lookY } = journey.sample(window.scrollY, now, dt)
        const transform = 'translate3d(' + (spot.x - sx) + 'px,' + (spot.y - sy) + 'px,0) scale(' + spot.width / baseWidth + ')'
        if (unit.style.transform !== transform) unit.style.transform = transform
        if (spot.width > 1) model.draw(elapsed, 1, lookX, lookY, shades, cue)
      } else {
        const follow = smooth(t / .68)
        const look = x.get() * (1 - follow) - .78 * follow
        const tilt = y.get() * (1 - follow) - .45 * follow + .69 * Math.sin(follow * Math.PI)
        model.draw(elapsed, t, look, tilt, shades, undefined, reduced ? 0 : hover.get())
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
      if (paused && !suspended || reduced) queue()
    })
    if (app) dialog.observe(app, { childList: true })
    const main = start.closest('main')
    if (main && reduced) dialog.observe(main, { attributeFilter: ['class'] })
    const onVisibility = () => { dirty = true; queue() }
    const fallback = async () => {
      if (disposed || flat || !model) return
      flat = true
      journey?.dispose()
      journey = undefined
      t = 0
      await model.poster(still)
      if (!disposed) measure()
    }
    canvas.addEventListener('webglcontextlost', fallback)
    document.addEventListener('visibilitychange', onVisibility)
    window.addEventListener('resize', measure)
    window.addEventListener('scroll', scroll, { passive: true })

    async function setup() {
      const { mountActor } = await import('./mascot3d')
      if (disposed) return
      model = mountActor(canvas!)
      if (!model.live) return fallback()
      if (!reduced) {
        journey = createJourney()
        for (const el of document.querySelectorAll('.section, .contact, .comparison, .prints, .model-stage, .letter, .timeline')) resize.observe(el)
      }
      measure()
      t = desired
    }
    setup().catch(fallback)
    return () => {
      disposed = true
      resize.disconnect()
      dialog.disconnect()
      journey?.dispose()
      canvas.removeEventListener('webglcontextlost', fallback)
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('resize', measure)
      window.removeEventListener('scroll', scroll)
      cancelAnimationFrame(frame)
      model?.dispose()
      unit.removeAttribute('data-phase')
      unit.removeAttribute('style')
      start.removeAttribute('style')
    }
  }, [button, reduced, x, y, hover])

  return { flight, surface, poster }
}

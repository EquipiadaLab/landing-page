import { useEffect, useRef, type RefObject } from 'react'
import type { Gaze } from './Mascot'
import type { mountActor } from './mascot3d'

const clamp = (value: number) => Math.max(0, Math.min(1, value))
function smooth(value: number) {
  const t = clamp(value)
  return t * t * (3 - 2 * t)
}

// The drawing, the 3D camera and the landing marker share an aspect ratio. Move
// their common frame in page coordinates so the flight also works in reverse.
export function useFlight(button: RefObject<HTMLButtonElement | null>, gaze: Gaze, reduced: boolean) {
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
    let active = true
    let frame = 0
    let previous = 0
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
      if (!frame && model && active && !document.hidden) frame = requestAnimationFrame(update)
    }
    const scroll = () => {
      desired = reduced ? 1 : clamp((window.scrollY - startAt) / span)
      queue()
    }
    const measure = () => {
      const a = start.getBoundingClientRect()
      const b = target.getBoundingClientRect()
      const edge = strip.getBoundingClientRect()
      const top = studio.getBoundingClientRect().top + window.scrollY
      const sx = a.left + a.width / 2
      const sy = a.top + a.height / 2
      dx = b.left + b.width / 2 - sx
      dy = b.top + b.height / 2 - sy
      crossing = edge.top + edge.height / 2 - sy
      scale = b.width / Math.max(1, start.offsetWidth)
      stacked = window.innerWidth <= 760
      // A small phone may have the whole illustration below the initial fold.
      startAt = Math.max(0, sy + window.scrollY - window.innerHeight * .75)
      span = Math.max(1, top - startAt - 74)
      dirty = true
      scroll()
    }

    const update = (now: number) => {
      frame = 0
      if (!model || disposed || document.hidden || !active) return
      const dt = Math.min(.1, (now - previous) / 1000)
      const moving = Math.abs(desired - t) > .00025
      if (!moving && !dirty && dt < 1 / 48) return queue()
      previous = now
      t = moving ? t + (desired - t) * (1 - Math.exp(-dt * 19)) : desired
      if (moving || dirty) {
        const reveal = smooth((t - .035) / .18)
        const lateral = smooth((t - .245) / (stacked ? .6 : .39))
        const passage = stacked ? .51 : .54
        const rise = clamp(t / passage)
        const vertical = crossing * (rise * .52 + rise * rise * .48)
          + (dy - crossing) * (1 - (1 - clamp((t - passage) / (1 - passage))) ** 1.65)
        const size = 1 + (scale - 1) * smooth((t - .07) / .49)
        const transform = 'translate3d(' + dx * lateral + 'px,' + vertical + 'px,0) scale(' + size + ')'
        if (reduced) {
          canvas.style.transform = transform
        } else {
          unit.style.transform = transform
          unit.style.setProperty('--scan', (reveal * 124 - 12) + '%')
          unit.style.setProperty('--backing', String(1 - .86 * smooth((t - .36) / .39)))
        }
        const phase = reduced ? 'still' : reveal === 0 ? 'ink' : reveal === 1 ? 'volume' : 'scan'
        if (unit.dataset.phase !== phase) unit.dataset.phase = phase
        dirty = moving
      }
      if (t <= .035) return
      const follow = smooth((t - .22) / .48)
      const look = x.get() * (1 - follow) - .78 * follow
      model.draw(reduced ? 0 : now * .001, t, look, y.get() * (1 - follow) - .45 * follow, Boolean(start.closest('.rockstar')))
      if (!reduced) queue()
    }

    const resize = new ResizeObserver(measure)
    resize.observe(hero)
    resize.observe(studio)
    resize.observe(start)
    resize.observe(target)
    const visible = new IntersectionObserver(() => {
      active = studio.getBoundingClientRect().bottom > 0 && hero.getBoundingClientRect().top < innerHeight
      if (active) queue()
    })
    visible.observe(hero)
    visible.observe(studio)
    const onVisibility = () => { dirty = true; queue() }
    const cleanup = () => {
      disposed = true
      resize.disconnect()
      visible.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('resize', measure)
      window.removeEventListener('scroll', scroll)
      cancelAnimationFrame(frame)
      model?.dispose()
      model = undefined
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
  }, [button, reduced, x, y])

  return { flight, surface }
}

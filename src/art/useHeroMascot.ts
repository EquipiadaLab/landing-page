import { useEffect, useRef, type RefObject } from 'react'
import { useReducedMotion, useSpring } from 'framer-motion'
import type { mountActor } from './mascot3d'

const follow = { stiffness: 175, damping: 23 }
const clamp = (n: number) => Math.max(0, Math.min(1, n))

export function useHeroMascot(button: RefObject<HTMLButtonElement | null>) {
  const portrait = useRef<HTMLSpanElement>(null)
  const surface = useRef<HTMLCanvasElement>(null)
  const poster = useRef<HTMLCanvasElement>(null)
  const reduced = useReducedMotion()
  const x = useSpring(0, follow)
  const y = useSpring(0, follow)
  const salute = useSpring(0, { stiffness: 116, damping: 16 })

  useEffect(() => {
    const box = button.current
    const unit = portrait.current
    const canvas = surface.current
    const still = poster.current
    const main = box?.closest('main')
    const strip = box?.closest('.hero')?.querySelector<HTMLElement>('.marquee')
    if (!box || !canvas || !still || !unit || !main || !strip) return

    let model: ReturnType<typeof mountActor> | undefined
    let disposed = false, visible = false, flat = false
    let frame = 0, previous = 0, elapsed = 0, departure = 0
    let shades = main.classList.contains('rockstar')
    let paused = !!document.querySelector('dialog')
    let cx = 0, cy = 0, width = 1, start = 0

    // Reframe locally on layout changes. The bottom of the portrait stays
    // behind the slanted marquee, even on tall tablets and stacked layouts.
    const measure = () => {
      const bounds = box.getBoundingClientRect()
      const edge = strip.getBoundingClientRect()
      width = Math.max(1, bounds.width)
      cx = bounds.left + width * .5
      const middle = bounds.top + bounds.height * .5
      const ribbon = edge.top + edge.height * .5 - middle - (cx - window.innerWidth * .5) * .0384
      const offset = Math.max(0, ribbon - width * .475)
      box.style.setProperty('--portrait', offset + 'px')
      box.style.setProperty('--fold', ribbon - offset + 'px')
      cy = middle + offset + window.scrollY
      start = Math.max(0, cy - window.innerHeight * .56)
    }

    function point(e: PointerEvent) {
      if (!visible || paused || e.pointerType === 'touch') return
      const dx = e.clientX - cx + width * .07
      const dy = e.clientY + window.scrollY - cy + width * .08
      const radius = Math.max(Math.hypot(dx, dy), width * .3)
      x.set(dx / radius)
      y.set(dy / radius)
    }
    function reset() { x.set(0); y.set(0); salute.set(0) }

    function draw(now: number) {
      frame = 0
      if (!model || !visible || paused || document.hidden || flat || disposed) return
      const dt = Math.min(.05, (now - previous) / 1000)
      previous = now
      if (!reduced) {
        elapsed += dt
        const target = clamp((window.scrollY - start) / (width * .52))
        departure += (target - departure) * (1 - Math.exp(-7 * dt))
      }
      // On departure only the gaze and pose change. No viewport translation.
      model.draw(elapsed, {
        x: reduced ? 0 : x.get() * (1 - departure),
        y: reduced ? 0 : y.get() * (1 - departure) + .7 * departure,
        salute: reduced ? 0 : clamp(salute.get()), scroll: departure, shades,
      })
      // Render a single frame of the new look behind the curtain, then let
      // the full-screen actor use the GPU until the hero is visible again.
      if (!reduced && !main?.hasAttribute('data-solo')) frame = requestAnimationFrame(draw)
    }

    const showPoster = async () => {
      if (!model || disposed) return
      flat = true
      await model.poster(still, shades)
      if (!disposed) unit.dataset.phase = 'poster'
    }
    const play = () => {
      cancelAnimationFrame(frame)
      if (visible && model && !flat && !paused && !document.hidden) {
        previous = performance.now()
        draw(previous)
        unit.dataset.phase = 'live'
      }
    }
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      box.classList.toggle('idle', !visible)
      if (!visible) reset()
      play()
    })
    const changes = new MutationObserver(() => {
      const previousShades = shades
      shades = main.classList.contains('rockstar')
      paused = !!document.querySelector('dialog')
      if (flat && previousShades !== shades) void showPoster()
      else play()
    })
    const layout = new ResizeObserver(measure)
    layout.observe(box)
    layout.observe(strip)
    layout.observe(box.parentElement!)
    measure()
    visibility.observe(box)
    changes.observe(main, { attributeFilter: ['class', 'data-solo'] })
    changes.observe(main.parentElement!, { childList: true })
    window.addEventListener('resize', measure)
    canvas.addEventListener('webglcontextlost', showPoster)
    document.addEventListener('visibilitychange', play)
    if (!reduced) {
      window.addEventListener('pointermove', point, { passive: true })
      document.addEventListener('pointerleave', reset)
      window.addEventListener('blur', reset)
    }

    import('./mascot3d').then(({ mountActor }) => {
      if (disposed) return
      model = mountActor(canvas)
      if (model.live) play()
      else void showPoster()
    })
    return () => {
      disposed = true
      visibility.disconnect()
      layout.disconnect()
      changes.disconnect()
      window.removeEventListener('resize', measure)
      canvas.removeEventListener('webglcontextlost', showPoster)
      document.removeEventListener('visibilitychange', play)
      document.removeEventListener('pointerleave', reset)
      window.removeEventListener('pointermove', point)
      window.removeEventListener('blur', reset)
      cancelAnimationFrame(frame)
      model?.dispose()
      reset()
    }
  }, [button, reduced, x, y, salute])

  return { portrait, surface, poster, salute }
}

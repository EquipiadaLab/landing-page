import { useEffect, useRef } from 'react'
import { useInView, useReducedMotion } from 'framer-motion'
import type { attachActor, Direction } from './localStage'

export default function Cameo(props: Direction) {
  const surface = useRef<HTMLCanvasElement>(null)
  const nearby = useInView(surface, { once: true, margin: '240px' })
  const reduced = useReducedMotion()
  const state = useRef(props)
  const actor = useRef<ReturnType<typeof attachActor>>(undefined)
  const { act, index, look, writing } = props

  useEffect(() => {
    state.current = { act, index, look, writing }
    actor.current?.update()
  }, [act, index, look, writing])

  useEffect(() => {
    if (!nearby) return
    let alive = true
    import('./localStage').then(({ attachActor }) => {
      if (!alive || !surface.current) return
      actor.current = attachActor(surface.current, () => state.current, !!reduced)
    }).catch(() => { /* Keep the printed illustrations on unsupported devices. */ })
    return () => {
      alive = false
      actor.current?.remove()
      actor.current = undefined
    }
  }, [nearby, reduced])

  return <canvas className={'cameo cameo-' + props.act} aria-hidden="true" ref={surface}/>
}

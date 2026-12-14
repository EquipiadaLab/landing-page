import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { motion, useInView, useMotionValueEvent, useReducedMotion, useScroll } from 'framer-motion'
import { Rotate3D, RotateCcw } from 'lucide-react'
import { Spark } from './Print'
import StageFallback from './StageFallback'
import type { createStage, SceneName } from './pixelStage'

type Stage = NonNullable<Awaited<ReturnType<typeof createStage>>>
type StageProps = { scene: SceneName; index: number; label: string }

export default function ModelStage({ scene, index, label }: StageProps) {
  const surface = useRef<HTMLCanvasElement>(null)
  const nearby = useInView(surface, { margin: '240px', once: true })
  const { scrollYProgress } = useScroll({ target: surface, offset: ['start end', 'end start'] })
  const reduced = useReducedMotion()
  const stage = useRef<Stage | null>(null)
  const [ready, setReady] = useState(false)
  const start = useRef({ origin: 0, last: 0, moved: false })
  const initial = useRef(index)

  useMotionValueEvent(scrollYProgress, 'change', value => stage.current?.setProgress(value))
  useEffect(() => {
    initial.current = index
    stage.current?.setIndex(index)
  }, [index])

  useEffect(() => {
    if (!nearby) return
    const signal = new AbortController()
    function stop() {
      signal.abort()
      stage.current = null
      setReady(false)
    }
    const canvas = surface.current!
    canvas.addEventListener('webglcontextlost', stop)
    async function mount() {
      const { createStage } = await import('./pixelStage')
      if (signal.signal.aborted) return
      const model = await createStage(canvas, scene, Boolean(reduced), signal.signal)
      if (!model || signal.signal.aborted) return
      model.setProgress(scrollYProgress.get())
      model.setIndex(initial.current)
      stage.current = model
      setReady(true)
    }
    mount().catch(stop)
    return () => {
      canvas.removeEventListener('webglcontextlost', stop)
      stop()
    }
  }, [nearby, scene, reduced, scrollYProgress])

  function move(e: PointerEvent<HTMLButtonElement>) {
    if (!e.currentTarget.hasPointerCapture(e.pointerId) || !e.isPrimary) return
    const drag = start.current
    if (Math.abs(e.clientX - drag.origin) > 4) drag.moved = true
    if (!drag.moved) return
    stage.current?.turn((e.clientX - drag.last) / e.currentTarget.clientWidth * .84)
    drag.last = e.clientX
  }

  return (
    <div className={'model-stage stage-' + scene} data-phase={index}>
      <div className="stage-print" aria-hidden="true">
        <svg viewBox="0 0 500 400">
          <Spark x={61} y={109} size={37} color={scene === 'studio' ? '#101010' : '#f8f7f2'}/>
          <Spark x={90} y={82} size={19} color="#ff3838"/>
          <Spark x={451} y={257} angle={12} size={35} color={scene === 'studio' ? '#101010' : '#f8f7f2'}/>
        </svg>
      </div>
      <div className="model-frame">
        {!ready && <div className="stage-flat" role="img" aria-label={label}>
          <StageFallback scene={scene} index={index}/>
        </div>}
        <motion.button className="turntable" type="button" aria-label={'Girar modelo 3D. ' + label}
          disabled={!ready} aria-hidden={!ready} initial={false} animate={{ opacity: ready ? 1 : 0 }}
          onPointerDown={e => {
            if (!e.isPrimary || e.button !== 0) return
            start.current = { origin: e.clientX, last: e.clientX, moved: false }
            e.currentTarget.setPointerCapture(e.pointerId)
          }}
          onPointerMove={move}
          onClick={e => { if (e.detail === 0 || !start.current.moved) stage.current?.turn(.125) }}
          onKeyDown={e => {
            if (!['ArrowLeft', 'ArrowRight', 'Home'].includes(e.key)) return
            e.preventDefault()
            if (e.key === 'Home') stage.current?.reset()
            else stage.current?.turn(e.key === 'ArrowRight' ? .125 : -.125)
          }}>
          <canvas ref={surface} aria-hidden="true"/>
        </motion.button>
      </div>
      <div className="turn-hint">
        {ready && <><Rotate3D size={20} aria-hidden="true"/>Arraste para girar
          <button type="button" aria-label="Restaurar posição do modelo" title="Restaurar posição" onClick={() => stage.current?.reset()}>
            <RotateCcw size={16}/>
          </button>
        </>}
      </div>
    </div>
  )
}

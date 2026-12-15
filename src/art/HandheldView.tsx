import { useEffect, useRef, useState } from 'react'
import { motion, useInView, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from 'framer-motion'
import type { buildHandheld } from './handheld'
import { Spark } from './Print'
import logo from '../../logos/sem-tipografia.svg'

// Both renderers use the same 600 × 430 screen, with the bottom band reserved for the caption.
export interface ScreenScene {
  title: string
  art: string
  size: number
  pose: (t: number) => { x: number; y: number; angle: number }
}

const scenes: ScreenScene[] = [
  {
    title: 'PRESS START',
    art: 'M48 68h12v18h18v12H60v18H48V98H30V86h18Z M527 203h12v18h18v12h-18v18h-12v-18h-18v-12h18Z M112 265h24v24h-24Z M464 31h24v24h-24Z',
    size: 222,
    pose: t => ({ x: 180 + 240 * t, y: 171 - 35 * Math.sin(t * Math.PI), angle: 26 * t - 13 }),
  },
  {
    title: 'PLAYTEST',
    art: 'M24 269H208V226H392V183H576V301H24Z M228 259H372V272H228Z M412 216H556V229H412Z M412 259H556V272H412Z M51 40h22v11h11V40h22v11h11v22h-11v11H95v11H84v11H73V95H62V84H51V73H40V51h11Z',
    size: 130,
    pose: t => ({
      x: 116 + 368 * t,
      y: 199 - 86 * t - 47 * Math.abs(Math.sin(t * 2 * Math.PI)),
      angle: -14 * Math.sin(t * 4 * Math.PI),
    }),
  },
  {
    title: 'NEXT LEVEL',
    art: 'M242 62a100 100 0 1 0 0 200a100 100 0 1 0 0-200Z M154 156Q165 80 248 80L226 101Q190 103 177 132Z M242 242Q305 234 325 186L297 205Q273 223 250 224Z M32 66h14V51h13v15h14v13H59v15H46V79H32Z M485 259h16v-16h13v16h16v13h-16v16h-13v-16h-16Z M478 69Q497 44 456 45Q370 48 188 118Q-26 204 25 245Q67 271 311 174Q445 116 478 69Z M456 70Q441 96 304 154Q49 252 38 230Q25 209 195 138Q405 54 456 70Z',
    size: 138,
    pose: t => ({
      x: 263 + 200 * Math.sin(t * Math.PI),
      y: 158 - 59 * Math.cos(t * Math.PI) - 26 * Math.sin(t * Math.PI),
      angle: 40 * t - 20,
    }),
  },
]

function HandheldFallback({ scene, progress }: { scene: ScreenScene; progress: MotionValue<number> }) {
  const scale = useTransform(progress, value => .879 + .121 * Math.sin(Math.PI * value))
  const transform = useTransform(progress, t => {
    const { x, y, angle } = scene.pose(t)
    return `translate(${x}px, ${y}px) rotate(${angle}deg)`
  })
  const side = scene.size
  return (
    <svg className="handheld-vector" viewBox="0 0 450 450" aria-hidden="true">
      <motion.g style={{ scale, rotate: -12, transformOrigin: '225px 225px' }}>
        <path d="M113 40H324L351 63V366L305 414H117L95 390V61Z" fill="#b51e2b" stroke="#101010" strokeWidth="6"/>
        <path d="M112 39H322L340 58V363L300 403H112L94 385V57Z" fill="#ff3838" stroke="#101010" strokeWidth="5"/>
        <path d="M100 379V62L116 46H320" fill="none" stroke="#ff7777" strokeWidth="5"/>
        <path d="M133 35H174M90 111V144" stroke="#252525" strokeWidth="11"/>
        <path d="M121 60H313L323 70V230L302 250H121L111 240V70Z" fill="#101010"/>
        <path d="M127 233H151M279 233H298" stroke="#ff3838" strokeWidth="4"/>
        <text x="217" y="241" fontFamily="Lilita One, sans-serif" textAnchor="middle" fontSize="16" fill="#f8f7f2">EQUIPIADA</text>
        <rect x="127" y="77" width="180" height="146" fill="#f8f7f2"/>
        <g transform="translate(127 84) scale(.3)">
          <path d={scene.art} fill="#101010" fillRule="evenodd"/>
          <motion.g style={{ transform }}>
            <rect x={-side/2-5} y={-side/2-5} width={side+10} height={side+10} rx={side*.2} fill="#f8f7f2"/>
            <image x={-side/2} y={-side/2} href={logo} width={side} height={side}/>
          </motion.g>
        </g>
        <text x="217" y="208" fontFamily="monospace" fontWeight="bold" textAnchor="middle" fontSize="17" fill="#101010">
          {scene.title}
        </text>
        <circle cx="159" cy="304" r="45" fill="#b51e2b"/>
        <path d="M119 304H198M159 265V344" stroke="#101010" strokeWidth="24"/>
        <path d="M182 364l30 -7M220 364l30 -7" stroke="#101010" strokeWidth="9"/>
        <path d="M271 358l7 23M281 354l7 23M291 350l7 23M301 346l7 23M311 342l7 23" stroke="#252525" strokeWidth="4"/>
        <circle cx="298" cy="290" r="18" fill="#f8f7f2" stroke="#101010" strokeWidth="5"/>
        <circle cx="255" cy="312" r="18" fill="#f8f7f2" stroke="#101010" strokeWidth="5"/>
      </motion.g>
    </svg>
  )
}

export default function HandheldView({ phase, next }: { phase: number; next: () => void }) {
  const surface = useRef<HTMLCanvasElement>(null)
  const model = useRef<ReturnType<typeof buildHandheld>>(null)
  const reduced = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: surface, offset: ['start end', 'end start'] })
  const travel = useTransform(scrollYProgress, [.08, .92], reduced ? [.5, .5] : [0, 1])
  const progress = useSpring(travel, { stiffness: 150, damping: 24 })
  useMotionValueEvent(progress, 'change', value => model.current?.setProgress(value))
  const nearby = useInView(surface, { once: true, margin: '70px' })
  const [loaded, setLoaded] = useState(false)
  useEffect(() => {
    const canvas = surface.current
    if (!nearby || !canvas) return
    let alive = true
    import('./handheld').then(({ buildHandheld }) => {
      if (!alive) return
      model.current = buildHandheld(canvas, Boolean(reduced))
      setLoaded(Boolean(model.current))
    }).catch(stop)
    function stop() {
      alive = false
      model.current?.dispose()
      model.current = null
      setLoaded(false)
    }
    canvas.addEventListener('webglcontextlost', stop)
    return () => {
      canvas.removeEventListener('webglcontextlost', stop)
      stop()
    }
  }, [reduced, nearby])
  useEffect(() => { model.current?.setChapter(scenes[phase], progress.get()) }, [phase, loaded, progress])

  return (
    <button className="handheld" aria-label="Mostrar a próxima área do estúdio" onClick={next}>
      <svg className="handheld-art" viewBox="0 0 520 520" aria-hidden="true">
        <defs>
          <pattern id="arcade-dots" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(20)">
            <circle cx="4" cy="4" r="2.6" fill="#f8f7f2"/>
          </pattern>
        </defs>
        <circle cx="262" cy="253" r="211" fill="url(#arcade-dots)" opacity=".2"/>
        <Spark x={78} y={342} size={58} angle={-10}/>
        <Spark x={53} y={313} size={24}/>
        <Spark x={418} y={93} size={44} angle={12} color="#ff3838"/>
        <path fill="#ff3838" d="M35 172L90 199L53 157L108 189L66 122L19 164L63 163Z"/>
        <path d="M96 77l23 23m0-23L96 100M55 235l17 17m0-17l-17 17M458 193l24 24m0-24l-24 24" stroke="#f8f7f2" strokeWidth="7"/>
      </svg>
      {!loaded && <HandheldFallback scene={scenes[phase]} progress={progress}/>}
      <canvas aria-hidden="true" ref={surface} className={loaded ? 'loaded' : ''} style={{ imageRendering: 'pixelated' }}/>
    </button>
  )
}

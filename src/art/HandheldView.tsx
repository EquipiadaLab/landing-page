import { useEffect, useRef, useState } from 'react'
import { useInView, useReducedMotion } from 'framer-motion'
import type { buildHandheld } from './handheld'
import { Spark } from './Print'
import logo from '../../logos/sem-tipografia.svg'

function HandheldFallback({ phase }: { phase: number }) {
  return (
    <svg className="handheld-vector" viewBox="0 0 450 450" aria-hidden="true">
      <g transform="rotate(-13 225 225)">
        <rect x="105" y="55" width="252" height="358" rx="23" fill="#b51e2b" stroke="#101010" strokeWidth="6"/>
        <rect x="94" y="39" width="246" height="364" rx="23" fill="#ff3838" stroke="#101010" strokeWidth="6"/>
        <rect x="111" y="60" width="212" height="190" rx="11" fill="#101010"/>
        <rect x="127" y="77" width="180" height="146" fill="#f8f7f2"/>
        <image x="173" y="90" href={logo} width="88" height="88"/>
        <text x="217" y="208" fontFamily="monospace" fontWeight="bold" textAnchor="middle" fontSize="17" fill="#101010">
          {['PRESS START', 'PLAYTEST', 'NEXT LEVEL'][phase]}
        </text>
        <path d="M119 304H198M159 265V344M187 360H247" stroke="#101010" strokeWidth="24"/>
        <circle cx="298" cy="290" r="18" fill="#f8f7f2" stroke="#101010" strokeWidth="5"/>
        <circle cx="255" cy="312" r="18" fill="#f8f7f2" stroke="#101010" strokeWidth="5"/>
      </g>
    </svg>
  )
}

export default function HandheldView({ phase, next }: { phase: number; next: () => void }) {
  const surface = useRef<HTMLCanvasElement>(null)
  const model = useRef<ReturnType<typeof buildHandheld>>(null)
  const reduced = useReducedMotion()
  const nearby = useInView(surface, { once: true, margin: '70px' })
  const [loaded, setLoaded] = useState(false)
  useEffect(() => {
    if (!nearby) return
    let alive = true
    import('./handheld').then(({ buildHandheld }) => {
      if (!alive || !surface.current) return
      model.current = buildHandheld(surface.current, Boolean(reduced))
      setLoaded(Boolean(model.current))
    }).catch(() => setLoaded(false))
    return () => {
      alive = false
      model.current?.dispose()
      model.current = null
      setLoaded(false)
    }
  }, [reduced, nearby])
  useEffect(() => { model.current?.setChapter(phase) }, [phase, loaded])

  return (
    <button className="handheld" aria-label="Avançar para o próximo capítulo" onClick={next}>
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
        <Spark x={464} y={316} size={43} angle={16}/>
        <path fill="#ff3838" d="M35 172L90 199L53 157L108 189L66 122L19 164L63 163ZM430 360L415 427L472 389L452 445L512 343L459 375L470 346Z"/>
        <path d="M96 77l23 23m0-23L96 100M55 235l17 17m0-17l-17 17M458 193l24 24m0-24l-24 24" stroke="#f8f7f2" strokeWidth="7"/>
      </svg>
      {!loaded && <HandheldFallback phase={phase}/>}
      <canvas aria-hidden="true" ref={surface} className={loaded ? 'loaded' : ''}/>
    </button>
  )
}

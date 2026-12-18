import { motion, useInView, useMotionValue, useReducedMotion, useSpring, useTransform, type MotionValue } from 'framer-motion'
import { useEffect, useRef } from 'react'
import { FrontShoe, BackShoe } from './Sneakers'
import { RockGlove, Fist } from './Gloves'
import { Backdrop } from './Print'
import { useFlight } from './useFlight'
import { mascotRaster } from './psx'

export type Gaze = { x: MotionValue<number>; y: MotionValue<number> }

export function Face({ x, y }: Gaze) {
  const lookX = useTransform(x, [-1, 1], [-11, 10])
  const lookY = useTransform(y, [-1, 1], [-12, 9])
  return (
    <g transform="translate(204 121) rotate(-12 138 121)" strokeLinejoin="round" strokeLinecap="round">
      {/* Rounded case and inked side panel */}
      <path d="M52 1H207Q224 1 240 12L271 37Q291 52 291 84V204Q291 250 236 250H56Q23 250 12 221L1 193V53Q1 1 52 1Z" fill="#252525" stroke="#101010" strokeWidth="12"/>
      <path d="M244 18L271 41Q286 54 287 73L286 174L259 209L286 158V192L261 223L282 203Q280 228 241 238Z" fill="#343433"/>
      <path d="M18 221Q31 240 59 240H208C237 240 250 225 250 191V53Q251 25 232 11Q255 19 257 53V196Q258 236 222 244H54Q31 243 18 221Z" fill="#f8f7f2"/>
      <rect width="249" height="238" rx="47" fill="#101010" />
      <path d="M9 128V52Q9 9 52 9H181L68 14Q17 13 16 58ZM158 230L199 224Q235 221 241 186Q241 229 203 230Z" fill="#464644"/>
      <path stroke="#f8f7f2" strokeWidth="4.4" d="M15 48Q20 16 54 14L110 12M127 11L139 11M268 47Q280 58 280 75" fill="none"/>
      <path stroke="#101010" strokeWidth="3.3" d="M263 171L276 150M263 184L281 157M265 156L273 142M268 132L279 112"/>
      <g className="eyes">
        <path d="M41 101C30 61 53 29 80 36C108 43 120 98 90 120Q68 103 41 101ZM135 120C110 108 116 34 151 24C185 14 203 57 194 92Q170 92 135 120Z" fill="#f8f7f2"/>
        <motion.g style={{ x: lookX, y: lookY }}>
          {[71, 152].map(cx => (
            <g key={cx}>
              <ellipse cx={cx} cy="79" rx="14.6" ry="22" transform={`rotate(-4 ${cx} 79)`} fill="#101010"/>
              <ellipse cx={cx - 5} cy="72" rx="4.1" ry="5.2" fill="#f8f7f2"/>
            </g>
          ))}
        </motion.g>
      </g>
      <g className="shades">
        <path d="M13 59H207V76H198V101H189V113H135V104H126V87H108V104H99V113H45V104H36V95H27V76H13Z" fill="#101010" stroke="#f8f7f2" strokeWidth="4"/>
        <path d="M39 73H49V83H59V93H49V83H39ZM59 73H69V83H79V93H69V83H59ZM134 73H144V83H154V93H144V83H134ZM154 73H164V83H174V93H164V83H154Z" fill="#f8f7f2"/>
      </g>
      <path d="M21 118Q130 178 232 109C226 177 192 217 124 217Q38 217 21 118Z" fill="#f8f7f2"/>
      <g fill="none" stroke="#101010" strokeWidth="5">
        <path d="M21 144C66 199 174 210 231 134"/>
        <path d="M51 127Q42 151 58 180M83 139Q75 162 87 186M120 143V222M158 141Q165 163 155 184M192 128Q203 147 192 172M62 170Q53 189 68 207M90 182Q83 201 95 219M152 183Q163 204 151 217M185 172Q198 182 183 204"/>
      </g>
      <path d="M14 127Q12 113 28 112M213 106Q229 94 238 108" fill="none" stroke="#f8f7f2" strokeWidth="4.4"/>
    </g>
  )
}

function Limb({ d, highlight }: { d:string; highlight:string }) {
  return (
    <g strokeLinecap="round" fill="none">
      <path d={d} stroke="#101010" strokeWidth="39"/>
      <path d={highlight} stroke="#686863" strokeWidth="3.4"/>
    </g>
  )
}

const spring = { damping: 22, stiffness: 170 }
export default function Mascot({ onPlay }: { onPlay: () => void }) {
  const box = useRef<HTMLButtonElement>(null)
  const reduced = useReducedMotion()
  const visible = useInView(box)
  const x = useSpring(0, spring)
  const y = useSpring(0, spring)
  const hover = useSpring(0, { damping: 13, stiffness: 85 })
  const { flight, surface, poster } = useFlight(box, { x, y }, hover, Boolean(reduced))

  useEffect(() => {
    if (reduced || !visible) return
    function move(event: PointerEvent) {
      const bounds = box.current!.getBoundingClientRect()
      const dx = event.clientX - (bounds.left + bounds.width * .44)
      const dy = event.clientY - (bounds.top + bounds.height * .38)
      const radius = Math.max(Math.hypot(dx, dy), bounds.width * .27)
      x.set(dx / radius)
      y.set(dy / radius)
    }
    function reset() { x.set(0); y.set(0); hover.set(0) }
    window.addEventListener('pointermove', move)
    document.addEventListener('pointerleave', reset)
    window.addEventListener('blur', reset)
    return () => {
      window.removeEventListener('pointermove', move)
      document.removeEventListener('pointerleave', reset)
      window.removeEventListener('blur', reset)
      reset()
    }
  }, [reduced, visible, x, y, hover])

  return (
    <button
      className={visible ? 'mascot' : 'mascot idle'} ref={box} onClick={onPlay}
      onPointerEnter={() => hover.set(1)} onPointerLeave={() => hover.set(0)}
      onFocus={() => hover.set(1)} onBlur={() => hover.set(0)}
      aria-label="Mascote da Equipiada, abrir jogo secreto"
    >
      <svg viewBox="0 0 720 660" aria-hidden="true"><Backdrop/></svg>
      <span className="mascot-flight" ref={flight}>
        <canvas className="mascot-3d" ref={surface} aria-hidden="true"/>
        <canvas className="mascot-3d poster-frame" ref={poster} {...mascotRaster} aria-hidden="true"/>
      </span>
      <svg className="scribble" aria-hidden="true" viewBox="0 0 720 660">
        <path d="M512 604Q446 615 433 540M420 563L433 537L456 553" stroke="#f8f7f2" strokeWidth="3.8" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
        <text x="522" y="614" transform="rotate(-8 522 614)" fill="#f8f7f2" fontSize="25">não clique.</text>
      </svg>
    </button>
  )
}

// Only the workshop compares the original ink drawing to the pencil study.
export function MascotDrawing({ gaze }: { gaze?: Gaze }) {
  const center = useMotionValue(0)
  const { x, y } = gaze ?? { x: center, y: center }
  return (
    <svg viewBox="0 0 720 660" aria-hidden="true">
      <Backdrop/>
      <Limb d="M394 333Q418 510 526 435" highlight="M418 378Q431 428 461 432"/>
      <BackShoe/>
      <Limb d="M318 342Q206 387 267 469" highlight="M250 436Q230 394 286 365"/>
      <FrontShoe/>
      <Limb d="M226 227Q143 192 127 327" highlight="M123 285Q140 212 192 217"/>
      <g transform="translate(-9 -21)"><Fist/></g>
      <Limb d="M459 294Q565 346 559 227" highlight="M476 316Q568 348 571 265"/>
      <RockGlove/>
      <Face x={x} y={y}/>
    </svg>
  )
}

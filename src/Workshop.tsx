import { motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion'
import { ChevronsLeftRight } from 'lucide-react'
import { memo, useRef, useState, type CSSProperties } from 'react'
import { useTranslation } from 'react-i18next'
import { Burst } from './Brand'
import { Fist, RockGlove } from './art/Gloves'
import { MascotDrawing, type Gaze } from './art/Mascot'
import ModelStage from './art/ModelStage'
import { BackShoe, FrontShoe } from './art/Sneakers'
import './workshop.css'

// Draw the rough pass in the same coordinate system and pose as the finished character.
function PencilStudy({ x, y, note }: Gaze & { note: string }) {
  const lookX = useTransform(x, [-1, 1], [-11, 10])
  const lookY = useTransform(y, [-1, 1], [-12, 9])
  return (
    <svg viewBox="0 0 720 660" aria-hidden="true" fill="none" strokeLinecap="round" strokeLinejoin="round">
      <defs>
        <pattern id="pencil-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(34)">
          <path d="M1 0V6 M3.5 1V5" stroke="#363531" strokeWidth="1.6" opacity=".68"/>
        </pattern>
        <g id="study-pose" stroke="#33332f" strokeWidth="3.6">
          <g strokeWidth="40" stroke="url(#pencil-hatch)">
            <path d="M394 333Q418 510 526 435M318 342Q206 387 267 469M226 227Q143 192 127 327M459 294Q565 346 559 227"/>
          </g>
          <g className="study-gear">
            <BackShoe/>
            <FrontShoe/>
            <g transform="translate(-9 -21)"><Fist/></g>
            <RockGlove/>
          </g>
          <g transform="translate(204 121) rotate(-12 138 121)">
            <path d="M186 0Q219-3 243 14L274 41Q290 54 291 83V203Q291 250 232 250H62Q29 250 14 223Z" fill="url(#pencil-hatch)"/>
            <path d="M-1 139L1 49Q0 0 53 0L207 1Q249 0 249 50L250 190Q250 239 201 238L48 239Q0 239-1 193Z" fill="#f8f7f2"/>
            <path d="M5 189L6 50Q4 4 54 6L165 4M134 234L201 232Q246 235 246 169M254 36L257 134" strokeWidth="1.7"/>
            <path d="M39 100C31 60 54 29 80 36C108 43 120 98 90 120Q69 102 39 100ZM135 120C109 107 115 35 151 24C185 14 202 56 195 92Q169 92 135 120Z"/>
            <motion.g style={{ x: lookX, y: lookY }} fill="url(#pencil-hatch)">
              <ellipse cx="71" cy="79" rx="15" ry="22"/>
              <ellipse cx="152" cy="79" rx="15" ry="22"/>
            </motion.g>
            <path d="M21 118Q130 178 232 109C226 177 192 217 124 217Q38 217 21 118ZM23 145C66 199 174 210 231 134M12 128Q12 110 31 113M213 106Q231 92 238 110"/>
            <path d="M51 133Q41 154 57 177M83 143Q74 161 87 186M120 147V216M158 143Q165 163 155 184M192 130Q202 152 192 172M62 171Q53 189 70 204M91 182Q83 201 95 214M152 183Q163 203 151 215M185 172Q198 184 183 200" strokeWidth="2.5"/>
          </g>
        </g>
      </defs>
      <g stroke="#34342e" strokeWidth="1.8" opacity=".45">
        <ellipse cx="354" cy="320" rx="269" ry="254" transform="rotate(-24 354 320)"/>
        <path d="M106 197C221-2 596-9 618 262M56 235L165 211M65 252L124 239M588 381L689 340M631 384L716 342M335 550L383 551M340 545H410"/>
      </g>
      <use href="#study-pose" transform="translate(3 -2) rotate(-.5 354 320)" opacity=".36"/>
      <use href="#study-pose"/>
      <g stroke="#393835" strokeWidth="1.8" opacity=".48">
        <ellipse cx="139" cy="363" rx="73" ry="63" transform="rotate(-38 139 363)"/>
        <ellipse cx="204" cy="538" rx="112" ry="75" transform="rotate(29 204 538)"/>
        <ellipse cx="565" cy="497" rx="101" ry="51" transform="rotate(26 565 497)"/>
        <ellipse cx="575" cy="172" rx="72" ry="66"/>
        <g transform="translate(204 121) rotate(-12 138 121)">
          <path d="M-21-1H298M-19 238H302M0-23V269M248-17V264M-28 76H284M-19 114Q118 157 277 91M112-30L119 258"/>
          <ellipse cx="123" cy="120" rx="131" ry="125"/>
          <ellipse cx="70" cy="78" rx="37" ry="46"/>
          <ellipse cx="157" cy="74" rx="41" ry="52"/>
        </g>
      </g>
      <g stroke="var(--color-primary-dark)" strokeWidth="2.7">
        <path d="M89 173L289 130M89 173H198M167 173Q166 162 163 157M146 133Q153 136 152 150M145 145L152 151L158 141"/>
        <path d="M75 422Q27 449 62 499L56 484M62 499L48 494M400 580Q348 597 305 573M309 587L302 572L319 568"/>
      </g>
      <g fill="var(--color-primary-dark)" fontFamily="var(--pen)" fontSize="29">
        <text x="86" y="129" transform="rotate(-9 86 129)">12°</text>
        <text x="408" y="595" transform="rotate(-6 408 595)">{note}</text>
      </g>
    </svg>
  )
}

const Layers = memo(function Layers({ x, y, note }: Gaze & { note: string }) {
  return (
    <div className="drawing-board" aria-hidden="true">
      <div className="drawing-layer finished"><MascotDrawing gaze={{ x, y }}/></div>
      <div className="drawing-layer study"><PencilStudy x={x} y={y} note={note}/></div>
    </div>
  )
})

const views = [
  { key: 'workshop.viewSketch', value: 100 },
  { key: 'workshop.viewCompare', value: 50 },
  { key: 'workshop.viewFinal', value: 0 },
] as const

export default function Workshop({ rock }: { rock: boolean }) {
  const { t } = useTranslation()
  const area = useRef<HTMLElement>(null)
  const manual = useRef(false)
  const reduced = useReducedMotion()
  const [position, setPosition] = useState(50)
  const [view3D, setShow3D] = useState<boolean>()
  const show3D = view3D ?? rock
  const [neutral, setNeutral] = useState(false)
  const [animate, setAnimate] = useState(false)
  const { scrollYProgress } = useScroll({ target: area, offset: ['start end', 'center center'] })
  const preview = useSpring(scrollYProgress, { stiffness: 160, damping: 25, skipInitialAnimation: true })
  const gazeX = useSpring(0, { stiffness: 155, damping: 20 })
  const gazeY = useTransform(gazeX, [-1, 0, 1], [.1, .95, .35])

  // The first deliberate input hands the divider over to the visitor for good.
  function compare(value: number, transition = false) {
    manual.current = true
    setShow3D(false)
    setAnimate(transition)
    setPosition(value)
    if (!reduced) gazeX.set((value - 44) / 21)
  }
  useMotionValueEvent(preview, 'change', progress => {
    if (manual.current || reduced) return
    const value = 50 + 35 * (1 - Math.min(1, Math.max(progress, 0)))
    setPosition(Math.round(value))
    gazeX.set((value - 44) / 21)
  })

  return (
    <section id="bastidores" className="section workshop" data-scene-step={show3D ? -1 : position} aria-labelledby="workshop-title">
      <div className="shell workshop-layout">
        <motion.div className="workshop-copy" initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: .55 }}>
          <div className="kicker"><Burst/>{t('workshop.kicker')}</div>
          <h2 id="workshop-title">{t('workshop.headingLine1')}<br/><em>{t('workshop.headingAccent')}</em></h2>
          <p>{t('workshop.body')}</p>
        </motion.div>
        <div className="workshop-views" role="group" aria-label={t('workshop.viewsAria')}>
          {views.map(({ key, value }) => (
            <button type="button" key={value} aria-pressed={!show3D && (value === 50 ? position > 0 && position < 100 : position === value)}
              onClick={() => compare(value, true)}>
              {t(key)}
            </button>
          ))}
          <button type="button" aria-pressed={show3D} onClick={() => {
            manual.current = true
            setShow3D(true)
          }}>{t('workshop.view3d')}</button>
        </div>
        <figure className="comparison" ref={area}>
          {show3D ? <motion.div className="comparison-area inspect" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <ModelStage scene="mascot" index={Number(neutral)} label={neutral ? t('workshop.modelNeutralLabel') : t('workshop.modelDefaultLabel')}/>
            <button className="pose-control" type="button" aria-pressed={neutral} onClick={() => setNeutral(value => !value)}>{t('workshop.tPose')}</button>
          </motion.div> :
          <div className={animate ? 'comparison-area shifting' : 'comparison-area'} style={{ '--cut': position + '%' } as CSSProperties}>
            <Layers x={gazeX} y={gazeY} note={t('workshop.pencilNote')}/>
            <input type="range" min="0" max="100" value={position}
              aria-label={t('workshop.sliderAria')}
              aria-valuetext={t('workshop.sliderValueText', { sketch: position, final: 100 - position })}
              onFocus={() => { manual.current = true }}
              onPointerDown={() => { manual.current = true }}
              onChange={event => compare(event.target.valueAsNumber)}
            />
            <span className="comparison-grip" aria-hidden="true"><ChevronsLeftRight strokeWidth={2.35}/></span>
          </div>}
          <figcaption>{show3D ? neutral ? t('workshop.captionNeutral') : rock ? t('workshop.captionRock') : t('workshop.caption3d') : t('workshop.captionCompare')}</figcaption>
        </figure>
      </div>
    </section>
  )
}

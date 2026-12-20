import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion'
import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import Cameo from './Cameo'
import './companion.css'
import { Face, type Gaze } from './Mascot'

// Local coordinates are centered on the face. Every appearance reuses the hero's ink and gaze.
function Head({ x, y }: Gaze) {
  return <g transform="translate(-350 -244)"><Face x={x} y={y}/></g>
}

// The cuff sits behind the knuckles. The three curled fingertips hook over
// the edge at y = 0. Mirror this local grip for the opposite hand.
function Grip() {
  return (
    <g fill="#f8f7f2" stroke="#101010" strokeWidth="3.2" strokeLinejoin="round" strokeLinecap="round">
      <path d="M-17-9C-20-20 10-23 15-15Q18-10 13-6L-13-4Z"/>
      <path d="M-23 4Q-22-10-14-12Q-7-16 1-13Q9-14 14-9C24-10 28 3 23 8Q20 12 15 10Q11 17 2 14Q-5 20-13 13C-22 16-26 10-23 4Z"/>
      <path d="M-22 4Q-19 12-13 8Q-6 15 1 9Q8 13 14 6Q22 8 23 2Q24 10 15 9Q10 16 1 12Q-6 18-13 11Q-22 14-22 4Z" fill="#c9c6be" stroke="none"/>
      <path fill="none" d="M-13 13Q-16 6-12-2M2 14Q-1 6 2-2M15 10Q13 5 15 1"/>
    </g>
  )
}

const soft = { stiffness: 175, damping: 23 }
const settle = { type: 'spring', stiffness: 240, damping: 20 } as const

// The scout stays on one ledge. Only the gaze and neck turn towards a project.
export function ProjectScout() {
  const anchor = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  const gaze = useSpring(0, soft)
  const down = useSpring(.85, soft)
  const tilt = useSpring(useTransform(gaze, [-1, 1], [3, 21]), soft)

  useEffect(() => {
    const scout = anchor.current
    const grid = scout?.parentElement
    if (!scout || !grid || reduced) return
    const events = new AbortController()
    const opts = { signal: events.signal, passive: true }
    const reset = () => { gaze.set(0); down.set(.85) }
    const look = (event: PointerEvent | FocusEvent) => {
      const card = (event.target as Element).closest('[data-project]')
      if (!card || ('pointerType' in event && event.pointerType === 'touch' && event.type === 'pointermove')) return
      const edge = scout.getBoundingClientRect()
      const rect = card.getBoundingClientRect()
      const x = 'clientX' in event ? event.clientX : rect.left + rect.width / 2
      const dx = x - edge.left - edge.width / 2
      const turn = Math.max(-1, Math.min(1, dx / (rect.width * .6)))
      gaze.set(turn)
      down.set(1 - .75 * Math.abs(turn))
    }

    grid.addEventListener('pointermove', look, opts)
    grid.addEventListener('pointerdown', look, opts)
    grid.addEventListener('focusin', look, opts)
    grid.addEventListener('pointerleave', event => {
      if (event.pointerType !== 'touch') reset()
    }, opts)
    grid.addEventListener('focusout', reset, opts)
    return () => events.abort()
  }, [gaze, down, reduced])

  return (
    <motion.div className="scout" aria-hidden="true" ref={anchor}
      initial={reduced ? false : 'hidden'} whileInView="peek" viewport={{ once: true, amount: .8 }}>
      <svg viewBox="-90 -87 180 108">
        <motion.g variants={{ hidden: { y: 82 }, peek: { y: 0 } }} transition={{ ...settle, delay: .5 }}>
          <g transform="translate(0 -30) scale(.264)">
            <motion.g style={{ rotate: tilt }}><Head x={gaze} y={down}/></motion.g>
          </g>
        </motion.g>
      </svg>
      <svg viewBox="-90 -87 180 108">
        <motion.g variants={{ hidden: { opacity: 0, y: -7 }, peek: { opacity: 1, y: 0 } }} transition={{ duration: .2, delay: .34 }}>
          <g transform="translate(-48 0) rotate(-6)"><Grip/></g>
          <g transform="translate(48 0) rotate(6) scale(-1 1)"><Grip/></g>
        </motion.g>
      </svg>
      <Cameo act="scout" look={gaze}/>
    </motion.div>
  )
}

export function Photographer({ index }: { index: number }) {
  const reduced = useReducedMotion()
  const x = useMotionValue(1)
  const y = useMotionValue(.3)

  return (
    <div aria-hidden="true" className="photographer">
      <svg viewBox="0 0 248 240">
        <g transform="translate(111 90) scale(.55) rotate(16)"><Head x={x} y={y}/></g>
        <motion.g key={index} initial={reduced ? false : { y: 0, rotate: -4 }}
          style={{ transformBox: 'view-box', transformOrigin: '126px 176px' }}
          animate={reduced ? undefined : { y: [0, -20, -20, 2, 0], rotate: [-4, -1, -1, -5, -4] }}
          transition={{ duration: .76, times: [0, .32, .46, .8, 1], ease: 'easeInOut' }}>
          <g stroke="#101010" strokeWidth="6" strokeLinejoin="round">
            <rect x="63" y="122" width="30" height="18" rx="4" fill="#9747FF"/>
            <path fill="#f8f7f2" d="M55 133H117L128 118H169L180 133H197Q209 133 209 145V204Q209 216 197 216H55Q43 216 43 204V145Q43 133 55 133Z"/>
            <path d="M43 155H209V201H43Z" fill="#9747FF"/>
            <path d="M47 158H205V166H47Z" fill="#6528C7" stroke="none"/>
            <path d="M137 131H159" strokeWidth="5" strokeLinecap="round"/>
            <circle cx="139" cy="176" r="43" fill="#252525"/>
            <circle cx="139" cy="176" r="32" fill="#f8f7f2"/>
            <circle cx="139" cy="176" r="21" fill="#252525"/>
            <circle cx="147" cy="168" r="7" fill="#f8f7f2" stroke="none"/>
          </g>
          <g transform="translate(47 176) rotate(-86) scale(1.46)"><Grip/></g>
          <g transform="translate(204 178) rotate(88) scale(-1.32 1.32)"><Grip/></g>
          {!reduced && <motion.path d="M182 103L198 94L194 72L208 87L227 76L220 96L240 105L219 110L213 129L202 113L183 118L192 106Z"
            fill="#f8f7f2" stroke="#101010" strokeWidth="4" initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: [0, 1, 1, 0], scale: [0, 1.12, .8, 0] }} transition={{ duration: .32, delay: .23 }}/>}
        </motion.g>
      </svg>
      <Cameo act="photo" index={index}/>
    </div>
  )
}

export function Postage({ writing, subject, onClick }: { writing: boolean; subject: number; onClick: () => void }) {
  const { t } = useTranslation()
  const reduced = useReducedMotion()
  const x = useMotionValue(-1)
  const y = useMotionValue(.72)
  return (
    <button type="button" className="stamp" aria-label={t('contact.stampAria')} aria-haspopup="dialog" onClick={onClick}>
      <motion.span className="stamp-paper" aria-hidden="true" initial={reduced ? false : { rotate: -12, scale: 1.12 }}
        whileInView={{ rotate: 9, scale: 1 }} viewport={{ once: true }} transition={settle}>
        <svg viewBox="0 0 400 384">
          <motion.g initial={false} animate={{ rotate: [-6, 3, 9][subject] }} transition={settle}
            style={{ transformBox: 'view-box', transformOrigin: '50% 50%' }}>
            <g transform="translate(200 192)"><Head x={x} y={y}/></g>
            {[-1, 1].map(side => (
              <motion.g key={side} initial={false} transition={settle}
                animate={{ x: writing ? 159 + side * 49 : 200 + side * 116, y: writing ? 155 - side * 9 : 292, rotate: side * (writing ? -8 : 26) }}>
                <g transform={`scale(${-side * 2.16} -2.16)`}><Grip/></g>
              </motion.g>
            ))}
          </motion.g>
        </svg>
        <Cameo act="stamp" index={subject} writing={writing}/>
      </motion.span>
      <svg className="postmark" aria-hidden="true" viewBox="0 0 100 50" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M0 11Q21-1 42 11T88 12M0 19Q21 7 42 19T88 20M0 27Q21 15 42 27T88 28"/>
      </svg>
    </button>
  )
}

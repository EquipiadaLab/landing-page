import { useLayoutEffect, useRef } from 'react'
import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion'
import { Face, type Gaze } from './Mascot'
import './companion.css'

// Local coordinates are centered on the face. Every appearance reuses the hero's ink and gaze.
function Head({ x, y }: Gaze) {
  return <g transform="translate(-350 -244)"><Face x={x} y={y}/></g>
}

function Mitten() {
  return (
    <g stroke="#101010" strokeWidth="3.4" strokeLinejoin="round" strokeLinecap="round">
      <path fill="#f8f7f2" d="M-21 2Q-20-14-6-15Q9-20 18-10Q26-2 18 7Q15 13 8 10Q3 17-5 12Q-13 17-17 10Z"/>
      <path fill="#cdcac1" stroke="none" d="M-18-2Q-9 11 7 6L19 0Q16 12 8 8Q2 15-5 10Q-16 15-18-2Z"/>
      <path fill="none" d="M-5 12Q-9 5-6-3M8 10Q5 4 8-3"/>
    </g>
  )
}

const soft = { stiffness: 175, damping: 23 }

// A ledge for the gloves. The head slides behind it as the row enters and leaves the viewport.
export function ProjectScout() {
  const anchor = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  const left = useSpring(0, { stiffness: 235, damping: 30 })
  const row = useMotionValue(0)
  const height = useSpring(0, soft)
  const fade = useSpring(0, soft)
  const gaze = useSpring(0, soft)
  const down = useMotionValue(.85)
  const roll = useTransform(gaze, [-1, 1], [4, 20])

  useLayoutEffect(() => {
    if (!anchor.current?.parentElement) return
    const grid = anchor.current.parentElement
    const cards = Array.from(grid.querySelectorAll<HTMLElement>('[data-project]'))
    if (!cards.length) return
    let active = cards[0]
    let fraction = .5
    let pending = 0
    let visible = false
    let ready = false

    // Layout offsets ignore the poster's temporary perspective and entry transforms.
    function position() {
      const poster = active.querySelector<HTMLElement>('.poster')
      if (!poster) return
      let top = 0
      let start = 0
      for (let el: HTMLElement | null = poster; el && el !== grid; el = el.offsetParent as HTMLElement | null) {
        top += el.offsetTop
        start += el.offsetLeft
      }
      const center = start + poster.offsetWidth * fraction
      const distance = (grid.getBoundingClientRect().top + top) / window.innerHeight
      const peek = Math.max(0, 1 - Math.abs(distance - .44) * 2)
      if (!ready || reduced || row.get() !== top) {
        // Never travel across a caption, an expanded note or a different line of cards.
        left.jump(center)
        row.set(top)
        height.jump(reduced ? 0 : 40)
        fade.jump(reduced ? 1 : 0)
      } else {
        left.set(center)
      }
      if (!reduced) {
        height.set((1 - peek) * 33)
        fade.set(Math.min(1, Math.max(0, (distance - .06) * 9)))
        gaze.set(Math.max(-1, Math.min(1, (fraction - .5) * 4 + (center - left.get()) / 110)))
      }
      ready = true
    }
    function refresh() {
      if (pending) return
      pending = requestAnimationFrame(() => {
        pending = 0
        // On a single-column layout the next cover takes over as it comes into view.
        const middle = window.innerHeight * .55
        let nearest = Math.abs(active.getBoundingClientRect().top - middle)
        for (const card of cards) {
          const distance = Math.abs(card.getBoundingClientRect().top - middle)
          if (distance < nearest - 30) {
            nearest = distance
            active = card
            fraction = .5
          }
        }
        position()
      })
    }
    function follow(event: PointerEvent | FocusEvent) {
      if (reduced) return
      const card = (event.target as Element).closest<HTMLElement>('[data-project]')
      if (!card) return
      const rect = (card.querySelector('.poster') ?? card).getBoundingClientRect()
      active = card
      fraction = 'clientX' in event && event.pointerType === 'mouse'
        ? .5 + (Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width)) - .5) * .47
        : .5
      position()
    }
    function scroll() { if (visible && !reduced) refresh() }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) refresh()
    }, { rootMargin: '100px' })
    const resize = new ResizeObserver(refresh)
    observer.observe(grid)
    resize.observe(grid)
    grid.addEventListener('pointermove', follow)
    grid.addEventListener('focusin', follow)
    window.addEventListener('scroll', scroll, { passive: true })
    position()
    return () => {
      observer.disconnect()
      resize.disconnect()
      grid.removeEventListener('pointermove', follow)
      grid.removeEventListener('focusin', follow)
      window.removeEventListener('scroll', scroll)
      cancelAnimationFrame(pending)
    }
  }, [left, row, height, gaze, fade, reduced])

  return (
    <motion.div className="scout" aria-hidden="true" ref={anchor} style={{ x: left, y: row, opacity: fade }}>
      <svg viewBox="-90 -87 180 108">
        <motion.g style={{ y: height }}>
          <g transform="translate(0 -33) scale(.261)">
            <motion.g style={{ rotate: roll, transformOrigin: '0px 0px' }}><Head x={gaze} y={down}/></motion.g>
          </g>
        </motion.g>
      </svg>
      <svg viewBox="-90 -87 180 108">
        <g transform="translate(-46 0) rotate(-6)"><Mitten/></g>
        <g transform="translate(46 0) rotate(7)"><Mitten/></g>
      </svg>
    </motion.div>
  )
}

export function Photographer({ index }: { index: number }) {
  const frame = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: frame, offset: ['start end', 'end start'] })
  const travel = useSpring(scrollYProgress, soft)
  const tilt = useTransform(travel, [0, .48, 1], [-21, 10, 18])
  const drift = useTransform(travel, [0, .48, 1], [24, -4, -20])
  const x = useMotionValue(1)
  const y = useTransform(travel, [0, 1], [-1, .5])

  return (
    <div aria-hidden="true" ref={frame} className="photographer">
      <motion.svg viewBox="0 0 240 236" style={reduced ? undefined : { rotate: tilt, y: drift }}>
        <g transform="translate(101 97) scale(.53) rotate(23)"><Head x={x} y={y}/></g>
        <motion.g animate={reduced ? undefined : { y: index % 2 ? -8 : 0, rotate: index % 2 ? -6 : -3 }}
          transition={{ type: 'spring', stiffness: 240, damping: 17 }} style={{ transformOrigin: '130px 169px' }}>
          <g stroke="#101010" strokeLinejoin="round" strokeWidth="6">
            <path fill="#f8f7f2" d="M67 127H84V118H107V128H123L131 112H173L182 128H197Q211 128 211 141V194Q211 208 197 208H67Q53 208 53 194V140Q53 127 67 127Z"/>
            <path fill="#ff3838" d="M53 148H211V193H53Z"/>
            <path d="M61 151H201V159H61Z" fill="#b51e2b" stroke="none"/>
            <path d="M140 121H163" fill="none" strokeWidth="5" strokeLinecap="round"/>
            <circle cx="152" cy="168" r="44" fill="#252525"/>
            <circle cx="152" cy="168" r="32" fill="#f8f7f2"/>
            <circle cx="152" cy="168" r="21" fill="#252525"/>
            <circle cx="161" cy="160" r="7" fill="#f8f7f2" stroke="none"/>
          </g>
          <g transform="translate(62 174) rotate(86) scale(1.59)"><Mitten/></g>
          <g transform="translate(209 178) rotate(-76) scale(1.19)"><Mitten/></g>
          {!reduced && <motion.path key={index} d="M185 94L202 88L198 66L211 83L229 70L220 91L236 99L215 102L215 120L202 104L187 112L194 99Z"
            fill="#f8f7f2" stroke="#101010" strokeWidth="3" initial={{ scale: .05, opacity: 0 }}
            animate={{ scale: [0, 1.12, .72, 0], opacity: [0, 1, 1, 0] }}
            transition={{ duration: .6, delay: .16 }} style={{ transformOrigin: '208px 94px' }}/>}
        </motion.g>
      </motion.svg>
    </div>
  )
}

export function Postage({ writing, subject, onClick }: { writing: boolean; subject: number; onClick: () => void }) {
  const stamp = useRef<HTMLButtonElement>(null)
  const reduced = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: stamp, offset: ['start end', 'center .7'] })
  const arrival = useSpring(scrollYProgress, soft)
  const turn = useTransform(arrival, [0, 1], [-23, 9])
  const scale = useTransform(arrival, [0, .72, .9, 1], [1.4, 1.26, .91, 1])
  const x = useMotionValue(-1)
  const y = useMotionValue(.72)
  return (
    <button type="button" className="stamp" aria-label="Examinar o selo da carta" aria-haspopup="dialog" ref={stamp} onClick={onClick}>
      <motion.span className="stamp-paper" aria-hidden="true" style={reduced ? undefined : { rotate: turn, scale }}>
        <svg viewBox="0 0 400 384">
          <motion.g animate={{ rotate: [-9, 8, 19][subject] }} transition={{ type: 'spring', stiffness: 240, damping: 14 }} style={{ transformOrigin: '200px 192px' }}>
            <g transform="translate(200 192)"><Head x={x} y={y}/></g>
            {[0,1].map(i => <motion.g key={i} animate={{ y: writing ? 152 : 315, x: writing ? (i ? 203 : 110) : (i ? 325 : 63) }}
              transition={{ type: 'spring', stiffness: 240, damping: 19 }}>
              <g transform={i ? 'rotate(-30) scale(2.5)' : 'rotate(14) scale(2.5)'}><Mitten/></g>
            </motion.g>)}
          </motion.g>
        </svg>
      </motion.span>
      <svg className="postmark" aria-hidden="true" viewBox="0 0 100 50" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M0 11Q21-1 42 11T88 12M0 19Q21 7 42 19T88 20M0 27Q21 15 42 27T88 28"/>
      </svg>
    </button>
  )
}

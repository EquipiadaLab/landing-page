import { useEffect, useLayoutEffect, useRef } from 'react'
import { ChevronsRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { stageSound } from '../audio'
import type { mountActor } from '../art/mascot3d'
import { mascotRaster } from '../art/psx'
import { downbeat, duration, type Change } from './solo'
import './stage-change.css'

interface Props {
  change: Change | null
  setChange: (value: Change | null) => void
  setRock: (value: boolean) => void
}

// One clock for the stage lights, the performance and the sound engineer.
// The extra portrait is created on demand and reused for subsequent encores.
export default function StageChange({ change, setChange, setRock }: Props) {
  const { t } = useTranslation()
  const stage = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const actor = useRef<ReturnType<typeof mountActor> | null>(null)

  useEffect(() => () => {
    actor.current?.dispose()
    actor.current = null
  }, [])

  useLayoutEffect(() => {
    const curtain = stage.current
    const surface = canvas.current
    if (!change || !curtain || !surface) return
    let done = false, switched = false, picked = false, chord = false, frame = 0
    const enter = change === 'enter'
    const start = performance.now()
    curtain.removeAttribute('data-reveal')
    curtain.style.setProperty('--cue', '0s')

    // Skip also works while Three.js is loading, and never leaves a dark screen.
    const finish = () => {
      if (done) return
      done = true
      cancelAnimationFrame(frame)
      setRock(enter)
      setChange(null)
    }
    const skipKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' || event.key === 'Tab' || event.key === 'Enter' || event.key === ' ') {
        if (event.key !== 'Tab') event.preventDefault()
        finish()
      }
    }
    const hide = () => { if (document.hidden) finish() }
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    reduced.addEventListener('change', finish)
    window.addEventListener('keydown', skipKey, true)
    document.addEventListener('visibilitychange', hide)
    curtain.addEventListener('click', finish)

    const prepare = async () => {
      const { mountActor } = await import('../art/mascot3d')
      if (done) return
      const player = actor.current ??= mountActor(surface)
      player.solo(change, enter ? 0 : 1 / 6)
      if (!player.live) {
        const { paintPoster } = await import('../art/poster')
        if (done) return
        player.solo(change, enter ? .593 : .78, paintPoster)
      }
    }
    prepare().catch(() => { /* Keep the lighting transition if 3D is unavailable. */ })

    const run = (now: number) => {
      if (done) return
      const p = Math.max(0, Math.min(1, (now - start) / duration[change]))
      if (p === 1) return finish()
      if (!switched && p >= (enter ? .12 : .765)) {
        switched = true
        setRock(enter)
      }
      if (!picked && p >= (enter ? .345 : .49)) {
        picked = true
        stageSound(enter ? 'draw' : 'stow')
      }
      if (!chord && p >= downbeat[change]) {
        chord = true
        stageSound(enter ? 'strike' : 'last')
      }
      if (p > .822 && !curtain.hasAttribute('data-reveal')) {
        curtain.setAttribute('data-reveal', '')
        if (!enter) stageSound('lights')
      }
      curtain.style.setProperty('--cue', -p + 's')
      if (actor.current?.live && p < .9) actor.current.solo(change, p)
      frame = requestAnimationFrame(run)
    }
    frame = requestAnimationFrame(run)
    return () => {
      done = true
      cancelAnimationFrame(frame)
      window.removeEventListener('keydown', skipKey, true)
      reduced.removeEventListener('change', finish)
      document.removeEventListener('visibilitychange', hide)
      curtain.removeEventListener('click', finish)
    }
  }, [change, setChange, setRock])

  return (
    <div ref={stage} hidden={!change} className="stage-change" data-change={change}>
      <div className="gig-scene" aria-hidden="true">
        <div className="gig-haze"/>
        <div className="gig-lights">
          {['left','center','right'].map(side =>
            <div key={side} className={'gig-light ' + side}><i/><b/></div>)}
        </div>
        <div className="gig-floor"><i/></div>
        <div className="gig-impact">
          <div className="gig-rays"/>
          <svg className="gig-art" viewBox="-525 -315 1050 630">
            <defs>
              <pattern id="gig-dots" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(30)">
                <circle cx="4.5" cy="4.5" r="3.1" fill="#1b052f"/>
              </pattern>
            </defs>
            <path fill="var(--impact)" d="M-384 -62 -170 -64 -243 -220 -83 -125 -44 -287 44 -154 196 -264 160 -117 371 -157 246 -48 458 24 237 51 311 221 110 128 125 271 -35 136 -178 242 -160 120 -440 170 -251 44Z"/>
            <ellipse rx="263" ry="205" fill="url(#gig-dots)" transform="rotate(-13)"/>
            {[-1, 1].map(side => (
              <g key={side} transform={'scale(' + side + ' 1) rotate(' + (side * 7) + ')'}>
                <path fill="var(--bolt)" d="M145 12 342 -195 316 -118 495 -244 348 -78 366 -138Z M228 72 385 67 359 92 520 113 325 110 354 83Z"/>
                <path fill="#fffbe5" d="M260 -122 269 -89 289 -82 269 -75 260 -43 254 -75 231 -82 253 -91Z M394 10 411 -16 460 -11 410 -5Z M303 114 312 141 329 147 312 152 303 180 297 152 276 146 297 140Z"/>
              </g>
            ))}
          </svg>
          <div className="gig-ring"/>
        </div>
        <div className="gig-player">
          <canvas ref={canvas} {...mascotRaster}/>
        </div>
        <div className="gig-glass"/>
      </div>
      <button type="button" className="gig-skip" aria-label={t('rockstar.skipAria')}>{t('rockstar.skip')} <ChevronsRight size={16}/></button>
    </div>
  )
}

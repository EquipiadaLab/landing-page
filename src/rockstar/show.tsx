import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Pause, Play, X, Zap } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { effect, enableAudio, riff, setRockSound, silence, stageSound } from '../audio'
import StageChange from './StageChange'
import type { Change } from './solo'
import './rockstar.css'

function currentMode() {
  try { return sessionStorage.getItem('equipiada-rockstar') === 'on' }
  catch { return false }
}

// Keep the look between the portfolio and its album. Audio always needs a gesture.
export function useShow(paused = false) {
  const { t } = useTranslation()
  const [rock, setRock] = useState(currentMode)
  const [sound, setSound] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [notice, setNotice] = useState('')
  const [change, setChange] = useState<Change | null>(null)
  const instant = useRef(false)

  useLayoutEffect(() => {
    document.documentElement.toggleAttribute('data-rockstar', rock)
    setRockSound(rock)
    if (instant.current) {
      effect(rock ? 'win' : 'start')
      instant.current = false
    }
    try { sessionStorage.setItem('equipiada-rockstar', rock ? 'on' : 'off') }
    catch { /* The page still works in private windows. */ }
  }, [rock])

  const toggle = useCallback(() => {
    if (change) return
    setPlaying(false)
    setNotice('')
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      instant.current = true
      setRock(!rock)
    } else {
      stageSound('out')
      setChange(rock ? 'leave' : 'enter')
    }
  }, [change, rock])

  function audio() {
    if (sound) {
      silence()
      setPlaying(false)
    } else {
      if (!enableAudio()) return setNotice(t('rockstar.audioBlocked'))
      effect('start')
    }
    setSound(!sound)
    if (!paused) setNotice(sound ? t('rockstar.soundOff') : t('rockstar.soundOn'))
  }

  function jam() {
    if (!playing && !enableAudio()) return setNotice(t('rockstar.audioBlocked'))
    setSound(true)
    setPlaying(!playing)
    setNotice('')
  }

  useEffect(() => {
    if (!playing || paused) return
    function sync() { riff(!document.hidden) }
    sync()
    document.addEventListener('visibilitychange', sync)
    return () => { document.removeEventListener('visibilitychange', sync); riff(false) }
  }, [playing, paused])

  useEffect(() => {
    if (!notice) return
    const timer = window.setTimeout(() => setNotice(''), 2300)
    return () => window.clearTimeout(timer)
  }, [notice])

  useEffect(() => {
    if (!sound || paused || change) return
    function click(e: MouseEvent) {
      const target = e.target instanceof Element && e.target.closest('a,button,label')
      if (!target || target.closest('[aria-disabled=true],.sound,.show-controls,[aria-haspopup=dialog],.mascot,.hearts')) return
      if (rock) effect(target.closest('.people-top,.tracklist,.timeline,.tape-chapters,.workshop-views,.handheld,.lang-switch') ? 'change' : 'click')
      else if (target.matches('main a')) effect('click')
    }
    document.addEventListener('click', click, true)
    return () => document.removeEventListener('click', click, true)
  }, [rock, sound, paused, change])

  const curtain = <StageChange change={change} setRock={setRock} setChange={setChange}/>
  return { rock, playing, sound, audio, jam, toggle, notice, setNotice, change, curtain }
}

export function Sound({ sound, toggle }: { sound: boolean; toggle: () => void }) {
  const { t } = useTranslation()
  const label = sound ? t('rockstar.muteAria') : t('rockstar.unmuteAria')
  return (
    <button type="button" className={'sound circle ' + (sound ? 'on' : '')} aria-pressed={sound} aria-label={label} title={label} onClick={toggle}>
      {[5, 12, 18, 9, 14, 5].map((height, i) => <span key={i} style={{ height, animationDelay: `-${i * 0.17}s` }}/>)}
    </button>
  )
}

export function ShowControls({ playing, jam, toggle }: ReturnType<typeof useShow>) {
  const { t } = useTranslation()
  const Action = playing ? Pause : Play
  const exitLabel = t('rockstar.exitTitle')
  return (
    <div className="show-controls">
      <button type="button" className="show-exit" onClick={toggle} title={exitLabel} aria-label={exitLabel}>
        <Zap size={15} fill="currentColor"/>Rockstar<X size={14} strokeWidth={3}/>
      </button>
      <button type="button" className="show-play" onClick={jam} aria-pressed={playing}>
        <Action size={13} fill="currentColor"/>{playing ? t('rockstar.pauseRiff') : t('rockstar.playRiff')}
      </button>
    </div>
  )
}

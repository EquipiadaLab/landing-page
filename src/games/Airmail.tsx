import { useEffect, useState } from 'react'
import { Mail, Pause, Play, RotateCcw } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { unlock } from '../achievements'
import { effect } from '../audio'
import { readNumber, saveNumber } from '../storage'
import { advanceFlight, dropLetter, routes, startFlight } from './flight'
import AirScene from './AirScene'
import './airmail.css'

export default function Airmail({ sound }: { sound: boolean }) {
  const { t } = useTranslation()
  const [flight, setFlight] = useState(startFlight)
  const [paused, setPaused] = useState(false)
  const [best, setBest] = useState(() => readNumber('airmail-best'))
  const { result, attempts, route, letter } = flight
  const won = result === 'won'
  const inFlight = !won && !paused && Boolean(letter)
  const label = won
    ? t('games.airmail.playAgain')
    : paused ? t('games.airmail.resume') : inFlight ? t('games.airmail.inFlight') : t('games.airmail.dropLetter')

  useEffect(() => {
    if (paused || won) return
    let frame = 0
    let last = performance.now()
    function loop(now: number) {
      const dt = Math.min(.06, (now - last) / 1000)
      last = now
      setFlight(current => advanceFlight(current, dt))
      frame = requestAnimationFrame(loop)
    }
    function pause() { setPaused(true) }
    window.addEventListener('blur', pause)
    document.addEventListener('visibilitychange', pause)
    frame = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('blur', pause)
      document.removeEventListener('visibilitychange', pause)
    }
  }, [paused, won])

  useEffect(() => {
    if (result && sound) effect(result === 'won' ? 'win' : result === 'hit' ? 'coin' : 'oops')
    if (result === 'won') {
      unlock('airmail')
      if (!best || attempts < best) {
        saveNumber('airmail-best', attempts)
        setBest(attempts)
      }
    }
  }, [result])

  function play() {
    if (inFlight) return
    if (won) setFlight(startFlight())
    else if (paused) setPaused(false)
    else setFlight(dropLetter)
    if (sound) effect(won ? 'start' : 'click')
  }

  return (
    <div className={'airmail' + (paused || won ? ' stopped' : '')}>
      <p>{t('games.airmail.intro')}</p>
      <div className="game-hud">
        <span>{t('games.airmail.routeHud', { current: route + 1, total: routes.length })}</span>
        <span>{t('games.airmail.drops', { count: attempts })}</span>
        <span>{t('games.airmail.bestHud', { best: best || '—' })}</span>
      </div>
      <button type="button" className="stage" aria-label={t('games.airmail.stageAria', { action: label })} tabIndex={-1}
        aria-disabled={inFlight} onClick={play}>
        <AirScene flight={flight}/>
        {(paused || won) && <span className="game-overlay">
          <b>{won ? t('games.airmail.routeComplete') : t('games.airmail.flightPaused')}</b>
          <span>{won ? t('games.airmail.deliveriesSummary', { count: attempts }) : t('games.airmail.tapToResume')}</span>
        </span>}
      </button>
      <div className="game-controls">
        <button type="button" className="pill primary play-action" onClick={play} aria-disabled={inFlight}>
          {won ? <RotateCcw size={18}/> : paused ? <Play size={18}/> : <Mail size={18}/>}
          {label}
        </button>
        {!won && <button type="button" className="circle" aria-label={paused ? t('games.airmail.resumeFlightAria') : t('games.airmail.pauseFlightAria')}
          onClick={() => setPaused(!paused)}>{paused ? <Play size={18}/> : <Pause size={18}/>}</button>}
      </div>
      <p className="game-caption" role="status">
        {paused ? t('games.airmail.pausedCaption') : result ? t(`games.airmail.${result}`) : route === 0
          ? t('games.airmail.firstRouteTip')
          : t('games.airmail.movingBoxTip')}
      </p>
    </div>
  )
}

import { useEffect, useState } from 'react'
import { Mail, Pause, Play, RotateCcw } from 'lucide-react'
import { unlock } from '../achievements'
import { effect } from '../audio'
import { readNumber, saveNumber } from '../storage'
import { advanceFlight, dropLetter, routes, startFlight } from './flight'
import AirScene from './AirScene'
import './airmail.css'

const feedback = {
  miss: 'A carta passou longe. Tente de novo.',
  hit: 'Entregue! Próxima parada…',
  won: 'Todas as cartas entregues!',
}

export default function Airmail({ sound }: { sound: boolean }) {
  const [flight, setFlight] = useState(startFlight)
  const [paused, setPaused] = useState(false)
  const [best, setBest] = useState(() => readNumber('airmail-best'))
  const { result, attempts, route, letter } = flight
  const won = result === 'won'
  const inFlight = !won && !paused && Boolean(letter)
  const label = won ? 'Jogar de novo' : paused ? 'Continuar' : inFlight ? 'Em voo' : 'Soltar carta'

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
      <p>Solte a carta um pouco antes de passar pela caixa. Ela mantém o impulso do avião.</p>
      <div className="game-hud">
        <span>Rota {route + 1}/{routes.length}</span>
        <span>{attempts} {attempts === 1 ? 'envio' : 'envios'}</span>
        <span>Melhor {best || '—'}</span>
      </div>
      <button type="button" className="stage" aria-label={label + ' na pista'} tabIndex={-1}
        aria-disabled={inFlight} onClick={play}>
        <AirScene flight={flight}/>
        {(paused || won) && <span className="game-overlay">
          <b>{won ? 'Rota concluída!' : 'Voo em pausa'}</b>
          <span>{won ? '3 entregas em ' + attempts + ' envios' : 'Toque para continuar'}</span>
        </span>}
      </button>
      <div className="game-controls">
        <button type="button" className="pill primary play-action" onClick={play} aria-disabled={inFlight}>
          {won ? <RotateCcw size={18}/> : paused ? <Play size={18}/> : <Mail size={18}/>}
          {label}
        </button>
        {!won && <button type="button" className="circle" aria-label={paused ? 'Retomar voo' : 'Pausar voo'}
          onClick={() => setPaused(!paused)}>{paused ? <Play size={18}/> : <Pause size={18}/>}</button>}
      </div>
      <p className="game-caption" role="status">
        {paused ? 'Voo pausado.' : result ? feedback[result] : route === 0
          ? 'Toque no céu ou use espaço para soltar. Faça as três entregas com o menor número de envios.'
          : 'A caixa agora se move. Mire onde ela vai estar quando a carta chegar.'}
      </p>
    </div>
  )
}

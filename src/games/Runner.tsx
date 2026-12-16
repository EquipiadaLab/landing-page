import { useCallback, useEffect, useRef, useState } from 'react'
import { Pause, Play, RotateCcw, ArrowUp } from 'lucide-react'
import mark from '../../logos/sem-tipografia.svg'
import { DURATION, FLOOR, PLAYER_X, advance, jump, newRun, score, type Run } from './physics'
import { effect } from '../audio'
import { readNumber, saveNumber } from '../storage'
import { unlock } from '../achievements'

type State = 'ready' | 'running' | 'paused' | 'lost' | 'win'
const messages = {
  ready: 'Fase secreta desbloqueada',
  paused: 'Em pausa',
  lost: 'Prazo vencido.',
  win: 'Entregue às 23h59.',
}

function Skyline({ distance }: { distance: number }) {
  return (
    <>
      <defs>
        <pattern id="city" width="380" height="230" patternUnits="userSpaceOnUse">
          <path d="M0 230V140H45V100H70V70H74V100H95V190H106V130H150V154H175V92H227V143H242V118H280V80H322V145H345V115H380V230Z" fill="#343432"/>
          <path d="M55 111H84M55 127H84M190 128H214M190 145H214M250 165H270M353 154H376M353 172H376M290 96H310" stroke="#655451" strokeWidth="6" strokeDasharray="6 5"/>
        </pattern>
        <pattern id="floor" width="45" height="38" patternUnits="userSpaceOnUse">
          <path d="M0 0L19 19M28 0L45 17" stroke="#b51e2b" strokeWidth="11"/>
        </pattern>
      </defs>
      <rect width="760" height="300" fill="#1e1e1e"/>
      <circle cx="585" cy="108" r="76" fill="#b51e2b"/>
      <path stroke="#f8f7f2" strokeWidth="4" d="M58 56h4M228 44h4M155 94h4M448 76h4M729 33h4M289 82h5"/>
      <rect width="1140" height="230" x="0" transform={`translate(${-distance * .25 % 380} 0)`} fill="url(#city)"/>
      <rect y={FLOOR} width="760" height="69" fill="#101010"/>
      <rect width="810" height="20" transform={`translate(${-distance % 45} ${FLOOR})`} fill="url(#floor)"/>
      <path d="M0 231H760" stroke="#f8f7f2" strokeWidth="5"/>
    </>
  )
}

function Stage({ run }: { run: Run }) {
  const flip = run.height ? Math.min(360, run.height * 1.2) : 0
  return (
    <svg viewBox="0 0 760 300" aria-hidden="true">
      <Skyline distance={run.distance}/>
      <ellipse cx={PLAYER_X} cy={FLOOR - 1} rx={32 - run.height / 9} ry="5" fill="black" opacity=".6"/>
      <g transform={`translate(${PLAYER_X} ${FLOOR - run.height - 32}) rotate(${flip || Math.sin(run.distance * .055) * 6})`}>
        <rect x="-28" y="-28" width="56" height="56" rx="13" fill="#f8f7f2"/>
        <image href={mark} width="50" height="50" x="-25" y="-25"/>
        <path d="M-19 30h14M5 30h14" stroke="#ff3838" strokeWidth="6" strokeLinecap="round"/>
      </g>
      {run.items.map((item, i) =>
        <g key={i} transform={`translate(${item.x} ${FLOOR - item.y})`}>
          {item.kind === 'star' ? (
            <path d="M0-21L6-7L21-7L10 4L14 20L0 11L-14 20L-10 4L-21-7L-6-7Z" fill="#f8f7f2" stroke="#101010" strokeWidth="3"/>
          ) : (
            <>
              <rect x="-21" y="-47" width="42" height="47" rx="4" fill="#ff3838" stroke="#101010" strokeWidth="3"/>
              <path d="M-11-52v12M11-52v12M-21-35h42M0-29v14M0-11v5" fill="none" stroke="#101010" strokeWidth="5"/>
            </>
          )}
        </g>)}
    </svg>
  )
}

export default function Runner({ sound }: { sound: boolean }) {
  const run = useRef(newRun())
  const [frame, render] = useState(run.current)
  const [state, setState] = useState<State>('ready')
  const [best, setBest] = useState(() => readNumber('record'))
  const active = state === 'running'
  const finished = state === 'lost' || state === 'win'

  const play = useCallback(() => {
    if (state === 'running') {
      if (jump(run.current) && sound) effect('jump')
    } else {
      if (state !== 'paused') run.current = newRun()
      if (sound) effect('start')
      setState('running')
    }
  }, [sound, state])

  useEffect(() => {
    function key(event: KeyboardEvent) {
      if (event.code === 'KeyP' && (active || state === 'paused')) {
        setState(active ? 'paused' : 'running')
      }
      if (event.code !== 'Space' && event.code !== 'ArrowUp') return
      if (event.code === 'Space' && event.target instanceof HTMLButtonElement && !event.target.classList.contains('play-action')) return
      event.preventDefault()
      if (!event.repeat) play()
    }
    function pause() {
      if (active) setState('paused')
    }
    window.addEventListener('keydown', key)
    window.addEventListener('blur', pause)
    document.addEventListener('visibilitychange', pause)
    return () => {
      window.removeEventListener('keydown', key)
      window.removeEventListener('blur', pause)
      document.removeEventListener('visibilitychange', pause)
    }
  }, [state, play, active])

  useEffect(() => {
    if (!active) return
    let id = 0
    let last = performance.now()
    function loop(now: number) {
      const current = run.current
      const before = current.stars
      const status = advance(current, Math.min(.06, (now - last) / 1000))
      last = now
      render({ ...current })
      if (sound && before < current.stars) effect('coin')
      if (status === 'running') {
        id = requestAnimationFrame(loop)
      } else {
        setState(status)
        if (status === 'win') unlock('sprint')
        if (sound) effect(status === 'lost' ? 'oops' : 'win')
        if (score(current) > best) {
          setBest(score(current))
          saveNumber('record', score(current))
        }
      }
    }
    id = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(id)
  }, [active, best, sound])

  return (
    <div className="runner">
      <p>Desvie dos prazos por 30 segundos. Pegue as estrelas para ganhar 25 pontos extras.</p>
      <div className="game-hud"><span>{Math.ceil(DURATION - frame.elapsed)}s</span><span>{score(frame)} pts</span><span>Recorde {best}</span></div>
      <button className="stage play-action" aria-label={active ? 'Pular' : 'Iniciar ou continuar partida'} onClick={play}>
        <Stage run={frame}/>
        {state !== 'running' && <span className="game-overlay" role="status">
          {state === 'win' && <span className="finish-flags" aria-hidden="true"/>}
          <b>{messages[state]}</b>
          {finished && <span>{score(frame)} pontos • {frame.stars} {frame.stars === 1 ? 'estrela' : 'estrelas'}</span>}
        </span>}
      </button>
      <div className="game-controls">
        <button className="pill primary play-action" onClick={play} autoFocus>
          {active ? <ArrowUp size={18}/> : finished ? <RotateCcw size={18}/> : <Play size={18}/>}
          {active ? 'Pular' : finished ? 'Jogar de novo' : state === 'paused' ? 'Continuar' : 'Jogar'}
        </button>
        {active && <button className="circle" onClick={() => setState('paused')} aria-label="Pausar"><Pause size={17}/></button>}
      </div>
      <p className="game-caption">
        {state === 'lost'
          ? (frame.elapsed < 5 ? 'Pressione espaço um pouco antes de chegar ao calendário.' : 'Nova previsão de entrega em negociação.')
          : 'Toque na pista, pressione espaço ou use ↑ para saltar. Repita no ar para o salto duplo. Use P para pausar.'}
      </p>
    </div>
  )
}

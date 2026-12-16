import { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { AudioWaveform, Dice5, Flame, Ghost, Heart, Joystick, Minus, Play, Plus, RotateCcw, Shuffle, Skull, Square, Star, Trash2 } from 'lucide-react'
import mark from '../../logos/sem-tipografia.svg'
import { unlock } from '../achievements'
import { effect, enableAudio, note } from '../audio'

const faces = [
  [Flame, 'fogo'], [Ghost, 'fantasma'], [Skull, 'caveira'],
  [Joystick, 'controle'], [Heart, 'coração'], [Star, 'estrela'],
] as const

function deal() {
  const cards = [...faces, ...faces]
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[cards[i], cards[j]] = [cards[j], cards[i]]
  }
  return cards
}

// The cards become twelve windows onto one print when the board is solved.
function Tile({ index }: { index: number }) {
  return (
    <svg className="memory-tile" viewBox={`${index % 4 * 100} ${Math.floor(index / 4) * 100} 100 100`}
      aria-hidden="true" style={{ animationDelay: index * 42 + 'ms' }}>
      <rect width="400" height="300" fill="#ff3838"/>
      <image href={mark} x="75" y="25" width="250" height="250" transform="rotate(-8 200 150)"/>
      <path d="M40 38V70M24 54H56M355 244V276M339 260H371" stroke="#f8f7f2" strokeWidth="10"/>
    </svg>
  )
}

export function Memory({ sound }: { sound: boolean }) {
  const [deck, setDeck] = useState(deal)
  const [shown, reveal] = useState<number[]>([])
  const [found, match] = useState<number[]>([])
  const [tries, setTries] = useState(0)
  const won = found.length === deck.length

  function turn(index: number) {
    if (shown.length === 2 || shown.includes(index) || found.includes(index)) return
    if (shown.length === 0) {
      if (sound) effect('click')
      reveal([index])
      return
    }
    setTries(tries + 1)
    if (deck[shown[0]] === deck[index]) {
      const last = found.length + 2 === deck.length
      if (last) unlock('memory')
      if (sound) effect(last ? 'win' : 'coin')
      match([...found, shown[0], index])
      reveal([])
    } else {
      if (sound) effect('click')
      reveal([...shown, index])
    }
  }
  useEffect(() => {
    if (shown.length === 2) {
      const timer = window.setTimeout(() => reveal([]), 850)
      return () => clearTimeout(timer)
    }
  }, [shown])

  function restart() {
    setDeck(deal())
    match([])
    reveal([])
    setTries(0)
  }

  return (
    <div className="memory">
      <p role="status">{won ? `Seis pares em ${tries} jogadas. Você revelou o mosaico da Equipiada!` : 'Vire duas cartas por vez para encontrar os seis pares.'}</p>
      <div className="memory-board">
        {deck.map(([Icon, name], i) => {
          const done = found.includes(i)
          const visible = done || shown.includes(i)
          return (
            <motion.button key={i} onClick={() => turn(i)} className={done ? 'found' : visible ? 'turned' : ''}
              aria-label={`Carta ${i + 1}, ${visible ? name : 'virada para baixo'}${done ? ', par encontrado' : ''}`}
              disabled={done} animate={{ rotateY: visible ? 180 : 0 }} transition={{ duration: .22 }}>
              {won ? <Tile index={i}/> : visible ? <Icon style={{ transform: 'scaleX(-1)' }}/> : '?'}
            </motion.button>
          )
        })}
      </div>
      <div className="game-controls">
        <b>{tries} {tries === 1 ? 'jogada' : 'jogadas'}</b>
        <button className="pill primary" onClick={restart}><RotateCcw size={17}/>{won ? 'Jogar de novo' : 'Reiniciar'}</button>
      </div>
    </div>
  )
}

const tracks = [
  { name: 'Bumbo', hit: () => note(180, .26, 'sine', 0, 42) },
  { name: 'Caixa', hit: () => { note(340, .13, 'square', 0, 164); note(2150, .05, 'triangle', 0, 550) } },
  { name: 'Chimbal', hit: () => note(8900, .05, 'sawtooth', 0, 1900) },
  { name: 'Baixo', hit: (i: number) => note([110,110,146.83,110,82.41,82.41,98,130.81][i], .25, 'triangle') },
]

// An original synth line on the hidden B-side. It shares the eight-step clock.
const sideB = [440, 659.25, 523.25, 587.33, 329.63, 392, 587.33, 392]

export function Beat() {
  const [pattern, setPattern] = useState([0b00010001, 0b01000100, 0b10101010, 0b10110001])
  const [playing, setPlaying] = useState(false)
  const [position, setPosition] = useState(-1)
  const [bpm, tempo] = useState(112)
  const [error, setError] = useState(false)
  const steps = useRef(pattern)
  const retro = playing && bpm === 88

  useEffect(() => { steps.current = pattern }, [pattern])

  useEffect(() => {
    if (!playing) return
    if (retro) unlock('beat')
    let step = 0
    function tick() {
      setPosition(step)
      tracks.forEach(({ hit }, row) => {
        if (steps.current[row] & (1 << step)) hit(step)
      })
      if (retro) note(sideB[step], .23, 'triangle')
      step = (step + 1) % 8
    }
    tick()
    const interval = window.setInterval(tick, 30000 / bpm)
    function pause() {
      if (document.hidden) { setPlaying(false); setPosition(-1) }
    }
    document.addEventListener('visibilitychange', pause)
    return () => {
      clearInterval(interval)
      document.removeEventListener('visibilitychange', pause)
    }
  }, [playing, bpm, retro])

  function toggle() {
    if (!enableAudio()) return setError(true)
    setPosition(-1)
    setPlaying(!playing)
  }

  return (
    <div className={retro ? 'beat side-b' : 'beat'}>
      <p role="status">{retro ? 'Lado B • 1985. Faixa extra em reprodução.' : 'Monte uma batida nos oito tempos e aperte play para ouvir.'}</p>
      <div className="sequencer">
        {tracks.map(({ name }, row) => <div key={name}>
          <b>{name}</b>
          {Array.from({length: 8}, (_, i) => {
            const active = Boolean(pattern[row] & (1 << i))
            return <button key={i} aria-pressed={active} aria-label={`${name}, tempo ${i + 1}`} className={position === i ? 'playing' : ''}
              onClick={() => setPattern(pattern.map((p, index) => row === index ? p ^ (1 << i) : p))}/>
          })}
        </div>)}
      </div>
      <div className="tempo">
        <AudioWaveform size={20} aria-hidden="true"/>
        <button aria-label="Diminuir uma batida por minuto" disabled={bpm === 65} onClick={() => tempo(bpm - 1)}><Minus size={16}/></button>
        <input type="range" min="65" max="180" value={bpm} aria-label="Batidas por minuto" onChange={e => tempo(Number(e.target.value))}/>
        <button aria-label="Aumentar uma batida por minuto" disabled={bpm === 180} onClick={() => tempo(bpm + 1)}><Plus size={16}/></button>
        <b>{bpm} bpm</b>
      </div>
      <div className="game-controls">
        <button className="pill primary" onClick={toggle}>{playing ? <Square size={16}/> : <Play size={16}/>}{playing ? 'Parar' : 'Tocar'}</button>
        <button className="circle" aria-label="Gerar batida aleatória" onClick={() => setPattern(pattern.map(() => Math.floor(256 * Math.random())))}><Shuffle size={18}/></button>
        <button className="circle" aria-label="Limpar sequência" onClick={() => {
          if (retro) { setPlaying(false); setPosition(-1) }
          setPattern([0, 0, 0, 0])
        }}><Trash2 size={18}/></button>
      </div>
      {error && <p role="alert">Este navegador não permite reproduzir áudio.</p>}
    </div>
  )
}

export function Orbits({ variant = 0, x = .35, y = .45 }: { variant?: number; x?: number; y?: number }) {
  return (
    <svg viewBox="-240 -175 480 350" className="orbit-lines" aria-hidden="true">
      {Array.from({length: 64}, (_, i) => {
        const t = i / 64
        const theta = t * Math.PI * 2
        const radius = 97 + (variant === 0 ? 0 : 17 * Math.sin(theta * (variant + 1)))
        const twist = (x - .5) * 100 + Math.cos(theta * (variant + 1)) * 34
        const color = .5 + .5 * Math.sin(theta * 2 + x * 2)
        return (
          <ellipse
            key={i} cx={radius} cy={0}
            rx={19 + x * 23} ry={36 + y * 41} fill="none"
            transform={`rotate(${t * 360 + x * 90}) rotate(${twist} ${radius} 0)`}
            stroke={`rgb(253 ${56 + color * 191} ${56 + color * 186})`} strokeWidth="1.85"
          />
        )
      })}
    </svg>
  )
}

function Answer() {
  return (
    <svg className="orbit-answer" aria-hidden="true" viewBox="-200 -145 400 290">
      {Array.from({ length: 42 }, (_, i) => (
        <path key={i} transform={`rotate(${i * 360 / 42})`} d={`M${85 + i * 31 % 61} 0h${6 + i % 3 * 9}`}
          stroke={i % 3 === 0 ? '#ff3838' : '#f8f7f2'} strokeWidth={i % 2 + 1.5} style={{ animationDelay: -(i % 8) * .09 + 's' }}/>
      ))}
      <g transform="skewX(-8)">
        <path d="M-57-37H-41V-7H-26V-37H-10V37H-26V9H-57ZM4-37H54V8H20V21H54V37H4V-8H38V-21H4Z"
          fill="#f8f7f2" stroke="#101010" strokeWidth="4"/>
      </g>
    </svg>
  )
}

export function Orbit() {
  const [coords, move] = useState({ x: .44, y: .68 })
  const [variant, change] = useState(1)
  const [pulses, pulse] = useState(0)
  const reduced = useReducedMotion()
  const answer = pulses === 3
  function transmit() {
    if (pulses === 2) unlock('orbit')
    pulse(answer ? 0 : pulses + 1)
  }
  return (
    <div className="orbit">
      <p role="status">{answer ? '42. Ainda estamos procurando a pergunta. Toque para voltar.' :
        pulses ? `Sinal recebido. ${pulses} de 3 pulsos no centro da órbita.` :
        'Mova o cursor ou arraste a figura para desenhar com as órbitas. Também vale usar as setas.'}</p>
      <div className="orbit-pad" tabIndex={0} role="application" aria-label="Órbitas interativas, use as setas para transformar ou Enter para enviar um pulso"
        onClick={e => {
          const rect = e.currentTarget.getBoundingClientRect()
          const dx = e.clientX - rect.left - rect.width / 2
          const dy = e.clientY - rect.top - rect.height / 2
          if (answer || Math.hypot(dx, dy) < Math.min(rect.width, rect.height) * .19) transmit()
        }}
        onPointerMove={e => {
          const box = e.currentTarget.getBoundingClientRect()
          move({ x: (e.clientX - box.left) / box.width, y: (e.clientY - box.top) / box.height })
        }}
        onKeyDown={event => {
          if (event.key === 'Enter' && !event.repeat) { transmit(); return }
          if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) return
          event.preventDefault()
          const dx = event.key === 'ArrowRight' ? .06 : event.key === 'ArrowLeft' ? -.06 : 0
          const dy = event.key === 'ArrowDown' ? .06 : event.key === 'ArrowUp' ? -.06 : 0
          move({ x: Math.max(0, Math.min(1, coords.x + dx)), y: Math.max(0, Math.min(1, coords.y + dy)) })
        }}>
        <motion.div animate={reduced ? {} : {rotate: 360}} transition={{duration: 28, ease: 'linear', repeat: Infinity}}>
          <Orbits {...coords} variant={variant}/>
        </motion.div>
        {answer ? <Answer/> : pulses > 0 && <span key={pulses} className="orbit-pulse" aria-hidden="true"/>}
      </div>
      <div className="game-controls">
        <button className="pill primary" onClick={() => { pulse(0); change((variant + 1) % 5) }}><Dice5 size={18}/>Mudar forma</button>
      </div>
    </div>
  )
}

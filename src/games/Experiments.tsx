import { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { AudioWaveform, Dice5, Flame, Ghost, Heart, Joystick, Play, RotateCcw, Shuffle, Skull, Square, Star, Trash2 } from 'lucide-react'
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
      if (sound) effect(found.length + 2 === deck.length ? 'win' : 'coin')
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
      <p role="status">{won ? `Seis pares encontrados em ${tries} jogadas.` : 'Vire duas cartas por vez para encontrar os seis pares.'}</p>
      <div className="memory-board">
        {deck.map(([Icon, name], i) => {
          const done = found.includes(i)
          const visible = done || shown.includes(i)
          return (
            <motion.button key={i} onClick={() => turn(i)} className={done ? 'found' : visible ? 'turned' : ''}
              aria-label={`Carta ${i + 1}, ${visible ? name : 'virada para baixo'}${done ? ', par encontrado' : ''}`}
              disabled={done} animate={{ rotateY: visible ? 180 : 0 }} transition={{ duration: .22 }}>
              {visible ? <Icon style={{ transform: 'scaleX(-1)' }}/> : '?'}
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

export function Beat() {
  const [pattern, setPattern] = useState([0b00010001, 0b01000100, 0b10101010, 0b10110001])
  const [playing, setPlaying] = useState(false)
  const [position, setPosition] = useState(-1)
  const [bpm, tempo] = useState(112)
  const [error, setError] = useState(false)
  const steps = useRef(pattern)

  useEffect(() => { steps.current = pattern }, [pattern])

  useEffect(() => {
    if (!playing) return
    let step = 0
    function tick() {
      setPosition(step)
      tracks.forEach(({ hit }, row) => {
        if (steps.current[row] & (1 << step)) hit(step)
      })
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
  }, [playing, bpm])

  function toggle() {
    if (!enableAudio()) return setError(true)
    setPosition(-1)
    setPlaying(!playing)
  }

  return (
    <div className="beat">
      <p>Monte uma batida nos oito tempos e aperte play para ouvir.</p>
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
      <label className="tempo">
        <AudioWaveform size={20}/>
        <input type="range" min="65" max="180" value={bpm} aria-label="Batidas por minuto" onChange={e => tempo(Number(e.target.value))}/>
        <b>{bpm} bpm</b>
      </label>
      <div className="game-controls">
        <button className="pill primary" onClick={toggle}>{playing ? <Square size={16}/> : <Play size={16}/>}{playing ? 'Parar' : 'Tocar'}</button>
        <button className="circle" aria-label="Gerar batida aleatória" onClick={() => setPattern(pattern.map(() => Math.floor(256 * Math.random())))}><Shuffle size={18}/></button>
        <button className="circle" aria-label="Limpar sequência" onClick={() => setPattern([0, 0, 0, 0])}><Trash2 size={18}/></button>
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

export function Orbit() {
  const [coords, move] = useState({ x: .44, y: .68 })
  const [variant, change] = useState(1)
  const reduced = useReducedMotion()
  return (
    <div className="orbit">
      <p>Mova o cursor ou arraste a figura para desenhar com as órbitas. Também vale usar as setas.</p>
      <div className="orbit-pad" tabIndex={0} role="application" aria-label="Órbitas interativas, use as setas para transformar"
        onPointerMove={e => {
          const box = e.currentTarget.getBoundingClientRect()
          move({ x: (e.clientX - box.left) / box.width, y: (e.clientY - box.top) / box.height })
        }}
        onKeyDown={event => {
          if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) return
          event.preventDefault()
          const dx = event.key === 'ArrowRight' ? .06 : event.key === 'ArrowLeft' ? -.06 : 0
          const dy = event.key === 'ArrowDown' ? .06 : event.key === 'ArrowUp' ? -.06 : 0
          move({ x: Math.max(0, Math.min(1, coords.x + dx)), y: Math.max(0, Math.min(1, coords.y + dy)) })
        }}>
        <motion.div animate={reduced ? {} : {rotate: 360}} transition={{duration: 28, ease: 'linear', repeat: Infinity}}>
          <Orbits {...coords} variant={variant}/>
        </motion.div>
      </div>
      <div className="game-controls">
        <button className="pill primary" onClick={() => change((variant + 1) % 5)}><Dice5 size={18}/>Mudar forma</button>
      </div>
    </div>
  )
}

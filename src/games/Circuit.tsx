import { useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react'
import { ArrowRight, RotateCcw, RotateCw, Zap } from 'lucide-react'
import { unlock } from '../achievements'
import { effect } from '../audio'
import { boards, fixed, neighbor, scramble, trace } from './wiring'
import './circuit.css'

const leads = ['M40 40V0', 'M40 40H80', 'M40 40V80', 'M40 40H0']
const directions = ['cima', 'direita', 'baixo', 'esquerda']
const keys = ['ArrowUp', 'ArrowRight', 'ArrowDown', 'ArrowLeft']

function Wire({ mask, turn, source }: { mask: number; turn: number; source: boolean }) {
  const path = leads.filter((_, d) => mask & (1 << d)).join('')
  return (
    <svg viewBox="0 0 80 80" aria-hidden="true" className="wire" style={{ transform: 'rotate(' + turn * 90 + 'deg)' }}>
      <path d={path} stroke="#101010" strokeWidth="16"/>
      <path d={path} stroke="currentColor" strokeWidth="9"/>
      {fixed(mask) ? (
        <>
          <circle cx="40" cy="40" r="23" fill="#101010" stroke="currentColor" strokeWidth="4"/>
          {source ? <Zap x="23" y="23" width="34" height="34" fill="#f8f7f2" stroke="#f8f7f2"/> :
            <circle cx="40" cy="40" r="12" fill="currentColor"/>}
        </>
      ) : (
        <>
          <circle cx="40" cy="40" r="11" fill="#101010"/>
          <circle cx="40" cy="40" r="7" fill="currentColor"/>
          <circle cx="40" cy="40" r="3" fill="#292929"/>
        </>
      )}
    </svg>
  )
}

export default function Circuit({ sound }: { sound: boolean }) {
  const [level, setLevel] = useState(0)
  const [initial, setInitial] = useState(() => scramble(0))
  const [turns, setTurns] = useState(initial)
  const [moves, setMoves] = useState(0)
  const grid = useRef<HTMLDivElement>(null)
  const action = useRef<HTMLButtonElement>(null)
  const board = boards[level]
  const { wires, size } = board
  const { powered, ports } = trace(board, turns)
  const solved = powered.size === wires.length
  const final = level === boards.length - 1

  useLayoutEffect(() => {
    if (solved) action.current?.focus({ preventScroll: true })
    else grid.current?.querySelector('button')?.focus({ preventScroll: true })
  }, [solved, level])

  function turn(index: number) {
    if (solved) return
    const next = [...turns]
    next[index]++
    const lit = trace(board, next).powered.size
    if (lit === wires.length && final) unlock('circuit')
    if (sound) effect(lit === wires.length ? 'win' : lit > powered.size ? 'coin' : 'click')
    setTurns(next)
    setMoves(moves + 1)
  }

  function restart() {
    const stage = solved ? (level + 1) % boards.length : level
    const next = solved ? scramble(stage) : initial
    setLevel(stage)
    setInitial(next)
    setTurns(next)
    setMoves(0)
    if (sound) effect('start')
  }

  function moveFocus(event: KeyboardEvent, index: number) {
    const direction = keys.indexOf(event.key)
    if (direction === -1) return
    event.preventDefault()
    let next = neighbor(index, direction, size)
    while (next >= 0 && next < wires.length) {
      if (!fixed(wires[next])) {
        grid.current?.querySelector<HTMLButtonElement>(`[data-wire="${next}"]`)?.focus()
        break
      }
      next = neighbor(next, direction, size)
    }
  }

  return (
    <div className="circuit-game">
      <p>Gire as peças para levar a energia do raio a todos os pontos da placa.</p>
      <div className="game-hud">
        <span>Placa {level + 1}/{boards.length}</span>
        <span role="status">{powered.size}/{wires.length} ligados</span>
        <span>{moves} {moves === 1 ? 'giro' : 'giros'}</span>
      </div>
      <div className={'circuit-frame' + (solved ? ' powered-up' : '')}>
        <div key={level} className="circuit-grid" ref={grid} style={{ gridTemplateColumns: `repeat(${size}, 1fr)` }}
          role="group" aria-label="Placa de circuitos">
          {wires.map((mask, i) => {
            const live = powered.has(i)
            const name = 'Linha ' + (Math.floor(i / size) + 1) + ', coluna ' + (i % size + 1)
            const portsText = directions.filter((_, d) => ports[i] & (1 << d)).join(', ')
            const label = name + ', ' + (live ? 'ligado' : 'desligado') + ', conexão para ' + portsText
            const wire = <Wire mask={mask} turn={turns[i]} source={i === 0}/>
            const className = 'circuit-cell' + (live ? ' live' : '')
            return fixed(mask)
              ? <span key={i} role="img" aria-label={(i === 0 ? 'Fonte. ' : 'Terminal. ') + label} className={className}>{wire}</span>
              : <button key={i} data-wire={i} className={className} aria-label={'Girar. ' + label}
                  disabled={solved} onClick={() => turn(i)} onKeyDown={e => moveFocus(e, i)}>{wire}</button>
          })}
        </div>
      </div>
      <div className="game-controls">
        <b role="status">{solved ? (final ? 'Portátil ligado!' : 'Placa ligada!') : <><RotateCw size={18}/>90° por giro</>}</b>
        <button ref={action} className={'pill' + (solved ? ' primary' : '')} onClick={restart}>
          {solved && !final ? <ArrowRight size={18}/> : <RotateCcw size={17}/>}
          {solved ? (final ? 'Jogar de novo' : 'Próxima placa') : 'Reiniciar'}
        </button>
      </div>
      <p className="game-caption">{solved
        ? final ? 'Três placas funcionando. A garantia sobreviveu por pouco.' : 'Circuito completo. A próxima placa já está na bancada.'
        : 'Toque para girar ou use as setas e Enter. O raio e os terminais são fixos.'}</p>
    </div>
  )
}

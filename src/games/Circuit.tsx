import { useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react'
import { ArrowRight, RotateCcw, RotateCw, Zap } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { unlock } from '../achievements'
import { effect } from '../audio'
import { boards, fixed, neighbor, scramble, trace } from './wiring'
import './circuit.css'

const leads = ['M40 40V0', 'M40 40H80', 'M40 40V80', 'M40 40H0']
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
  const { t } = useTranslation()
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

  const directions = t('games.circuit.directions', { returnObjects: true }) as string[]

  return (
    <div className="circuit-game">
      <p>{t('games.circuit.intro')}</p>
      <div className="game-hud">
        <span>{t('games.circuit.boardHud', { current: level + 1, total: boards.length })}</span>
        <span role="status">{t('games.circuit.poweredHud', { powered: powered.size, total: wires.length })}</span>
        <span>{t('games.circuit.turns', { count: moves })}</span>
      </div>
      <div className={'circuit-frame' + (solved ? ' powered-up' : '')}>
        <div key={level} className="circuit-grid" ref={grid} style={{ gridTemplateColumns: `repeat(${size}, 1fr)` }}
          role="group" aria-label={t('games.circuit.gridAria')}>
          {wires.map((mask, i) => {
            const live = powered.has(i)
            const portsText = directions.filter((_, d) => ports[i] & (1 << d)).join(', ')
            const label = t('games.circuit.cellLabel', {
              row: Math.floor(i / size) + 1,
              col: i % size + 1,
              status: live ? t('games.circuit.powered') : t('games.circuit.unpowered'),
              ports: portsText,
            })
            const wire = <Wire mask={mask} turn={turns[i]} source={i === 0}/>
            const className = 'circuit-cell' + (live ? ' live' : '')
            return fixed(mask)
              ? <span key={i} role="img" aria-label={(i === 0 ? t('games.circuit.sourcePrefix') : t('games.circuit.terminalPrefix')) + label} className={className}>{wire}</span>
              : <button key={i} data-wire={i} className={className} aria-label={t('games.circuit.rotatePrefix') + label}
                  disabled={solved} onClick={() => turn(i)} onKeyDown={e => moveFocus(e, i)}>{wire}</button>
          })}
        </div>
      </div>
      <div className="game-controls">
        <b role="status">{solved ? (final ? t('games.circuit.handheldOn') : t('games.circuit.boardOn')) : <><RotateCw size={18}/>{t('games.circuit.perTurn')}</>}</b>
        <button ref={action} className={'pill' + (solved ? ' primary' : '')} onClick={restart}>
          {solved && !final ? <ArrowRight size={18}/> : <RotateCcw size={17}/>}
          {solved ? (final ? t('games.circuit.playAgain') : t('games.circuit.nextBoard')) : t('games.circuit.reset')}
        </button>
      </div>
      <p className="game-caption">{solved
        ? final ? t('games.circuit.finalCaption') : t('games.circuit.solvedCaption')
        : t('games.circuit.controlsCaption')}</p>
    </div>
  )
}

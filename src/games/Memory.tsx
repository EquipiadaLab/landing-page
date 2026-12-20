import { Flame, Ghost, Heart, Joystick, RotateCcw, Skull, Star } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { motion } from 'framer-motion'
import mark from '../../logos/sem-tipografia.svg'
import { unlock } from '../achievements'
import { effect } from '../audio'

const faces = [
  [Flame, 'flame'], [Ghost, 'ghost'], [Skull, 'skull'],
  [Joystick, 'joystick'], [Heart, 'heart'], [Star, 'star'],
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
      <rect width="400" height="300" fill="#9747FF"/>
      <image href={mark} x="75" y="25" width="250" height="250" transform="rotate(-8 200 150)"/>
      <path d="M40 38V70M24 54H56M355 244V276M339 260H371" stroke="#f8f7f2" strokeWidth="10"/>
    </svg>
  )
}

export function Memory({ sound }: { sound: boolean }) {
  const { t } = useTranslation()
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
      <p role="status">{won ? t('games.memory.won', { count: tries }) : t('games.memory.intro')}</p>
      <div className="memory-board">
        {deck.map(([Icon, faceKey], i) => {
          const done = found.includes(i)
          const visible = done || shown.includes(i)
          return (
            <motion.button key={i} onClick={() => turn(i)} className={done ? 'found' : visible ? 'turned' : ''}
              aria-label={t('games.memory.cardAria', {
                index: i + 1,
                state: visible ? t(`games.memory.faces.${faceKey}`) : t('games.memory.faceDown'),
                matched: done ? t('games.memory.matched') : '',
              })}
              disabled={done} animate={{ rotateY: visible ? 180 : 0 }} transition={{ duration: .22 }}>
              {won ? <Tile index={i}/> : visible ? <Icon style={{ transform: 'scaleX(-1)' }}/> : '?'}
            </motion.button>
          )
        })}
      </div>
      <div className="game-controls">
        <b>{t('games.memory.moves', { count: tries })}</b>
        <button className="pill primary" onClick={restart}><RotateCcw size={17}/>{won ? t('games.memory.playAgain') : t('games.memory.restart')}</button>
      </div>
    </div>
  )
}

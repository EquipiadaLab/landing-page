import { useLayoutEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { X } from 'lucide-react'
import type { Activity } from '../content'
import { Sound } from '../rockstar/show'
import Runner from './Runner.tsx'
import { Memory } from './Memory'
import Circuit from './Circuit'
import Airmail from './Airmail'
import './games.css'

const activities = {
  arcade: { title: 'Fuga do prazo', Game: Runner },
  memory: { title: 'Memória RAM', Game: Memory },
  circuit: { title: 'Curto-circuito', Game: Circuit },
  airmail: { title: 'Correio aéreo', Game: Airmail },
}

interface GameProps {
  game: Activity
  sound: boolean
  onSound: () => void
  close: () => void
}

export default function GameDialog({ game, sound, onSound, close }: GameProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const { title, Game } = activities[game]

  useLayoutEffect(() => {
    const el = dialog.current!
    el.showModal()
    el.querySelector<HTMLButtonElement>('.game-controls .play-action, [data-wire]')?.focus({ preventScroll: true })
    return () => el.close()
  }, [])

  return (
    <dialog ref={dialog} aria-labelledby="activity-title" onCancel={e => { e.preventDefault(); close() }} onClick={e => {
      if (e.target === dialog.current) close()
    }}>
      <motion.div className="console" initial={{ y: 15, scale: .95, opacity: 0 }} animate={{ y: 0, scale: 1, opacity: 1 }} transition={{duration: .25}}>
        <div className="console-top">
          <h2 id="activity-title">{title}<em>.</em></h2>
          <Sound sound={sound} toggle={onSound}/>
          <button className="circle" aria-label="Fechar" onClick={close}><X size={20}/></button>
        </div>
        <Game sound={sound}/>
      </motion.div>
    </dialog>
  )
}

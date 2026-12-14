import { useLayoutEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { X } from 'lucide-react'
import { projects, type Activity } from '../content'
import { Sound } from '../Hero'
import Runner from './Runner.tsx'
import { Memory, Beat, Orbit } from './Experiments'
import './games.css'

interface GameProps {
  game: Activity
  sound: boolean
  onSound: () => void
  close: () => void
}

export default function GameDialog({ game, sound, onSound, close }: GameProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const title = game === 'arcade' ? 'Fuga do prazo' : projects.find(p => p.id === game)?.title

  useLayoutEffect(() => {
    const el = dialog.current!
    el.showModal()
    el.querySelector<HTMLButtonElement>('.game-controls .play-action')?.focus()
    return () => el.close()
  }, [])

  return (
    <dialog ref={dialog} aria-labelledby="activity-title" onCancel={e => { e.preventDefault(); close() }} onClick={e => {
      if (e.target === dialog.current) close()
    }}>
      <motion.div className="console" initial={{ y: 15, scale: .95, opacity: 0 }} animate={{ y: 0, scale: 1, opacity: 1 }} transition={{duration: .25}}>
        <div className="console-top">
          <h2 id="activity-title">{title}<em>.</em></h2>
          {(game === 'arcade' || game === 'memory') && <Sound sound={sound} toggle={onSound}/>}
          <button className="circle" aria-label="Fechar" onClick={close}><X size={20}/></button>
        </div>
        {game === 'arcade' && <Runner sound={sound}/>}
        {game === 'memory' && <Memory sound={sound}/>}
        {game === 'beat' && <Beat/>}
        {game === 'orbit' && <Orbit/>}
      </motion.div>
    </dialog>
  )
}

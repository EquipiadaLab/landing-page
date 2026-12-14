import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Header, Hero } from './Hero'
import { Studio, Footer } from './Sections'
import Team, { goToMember } from './Team'
import Projects from './Portfolio'
import Workshop from './Workshop'
import { CreativeProcess, History } from './Story'
import { Heart } from './Brand'
import GameDialog from './games/GameDialog'
import type { Activity } from './content'
import { enableAudio, effect } from './audio'
import { readNumber, saveNumber } from './storage'

export default function App() {
  const [game, setGame] = useState<Activity | null>(null)
  const [sound, setSound] = useState(false)
  const [toast, setToast] = useState('')
  const [lives, setLives] = useState(3)
  const [secrets, setSecrets] = useState(() => readNumber('secrets'))
  const [shades, setShades] = useState(false)
  const logo = useRef({ clicks: 0, last: 0 })

  useEffect(() => {
    // The destination may not have existed yet when the browser first read the fragment.
    if (!location.hash || window.scrollY > 0) return
    document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' })
  }, [])

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(''), 2700)
    return () => clearTimeout(timer)
  }, [toast])

  useEffect(() => {
    if (lives !== 0) return
    const timer = setTimeout(() => setLives(3), 2650)
    return () => clearTimeout(timer)
  }, [lives])

  useEffect(() => { saveNumber('secrets', secrets) }, [secrets])

  function onSound() {
    if (!sound) {
      if (!enableAudio()) {
        setToast('O navegador bloqueou o áudio.')
        return
      }
      effect('start')
    }
    setSound(!sound)
    if (!game) setToast(sound ? 'Som desligado' : 'Som ligado')
  }

  function onHeart() {
    if (!lives) return
    if (sound) effect(lives === 1 ? 'win' : 'oops')
    setLives(lives - 1)
    if (lives === 1) {
      setToast('Óbito registrado com sucesso.')
      setSecrets(value => value | 2)
    }
  }

  const toggleShades = useCallback(() => {
    if (sound) effect('win')
    setSecrets(value => value | 4)
    setShades(!shades)
    setToast('')
  }, [shades, sound])

  function onLogo() {
    const now = Date.now()
    if (now - logo.current.last > 1500) logo.current.clicks = 0
    logo.current.last = now
    logo.current.clicks++
    if (logo.current.clicks === 5) {
      logo.current.clicks = 0
      toggleShades()
    }
  }

  useEffect(() => {
    if (game) return
    const code = '↑↑↓↓←→←→ba'
    let keys = ''
    function unlock(e: KeyboardEvent) {
      if (e.ctrlKey || e.altKey || e.metaKey) return
      if (e.target instanceof HTMLElement && e.target.matches('input, textarea, [contenteditable]')) return
      const arrows: Record<string, string> = { ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→' }
      keys = (keys + (arrows[e.key] || e.key.toLowerCase())).slice(-code.length)
      if (keys === code) {
        document.getElementById('inicio')?.scrollIntoView()
        toggleShades()
      }
    }
    window.addEventListener('keydown', unlock)
    return () => window.removeEventListener('keydown', unlock)
  }, [game, toggleShades])

  function open(activity: Activity) {
    if (sound) effect('start')
    if (activity === 'arcade') setSecrets(value => value | 1)
    setToast('')
    setGame(activity)
  }

  return (
    <>
      <main className={shades ? 'rockstar' : undefined} onClickCapture={event => {
        if (sound && (event.target as Element).closest('a')) effect('click')
      }}>
        <Header sound={sound} onLogo={onLogo} onSound={onSound}/>
        <Hero lives={lives} onHeart={onHeart} onPlay={() => open('arcade')}/>
        <Studio/>
        <Projects open={open} onMember={goToMember}/>
        <CreativeProcess/>
        <Workshop/>
        <History/>
        <Team/>
      </main>
      <Footer secrets={secrets} notify={setToast}/>
      {game && <GameDialog game={game} sound={sound} onSound={onSound} close={() => setGame(null)}/>}
      {lives === 0 && <div className="respawn" aria-hidden="true">
        {Array.from({length: 19}, (_, i) =>
          <span key={i} style={{ left: (i * 5.5) + '%', animationDelay: ((i * 37) % 13) * .051 + 's' }}><Heart/></span>
        )}
      </div>}
      <AnimatePresence>
        {toast && <motion.div key={toast} role="status" className="toast" initial={{opacity: 0, y: 12}} animate={{opacity: 1, y: 0}} exit={{opacity: 0, y: 8}}>
          <Heart/>{toast}
        </motion.div>}
      </AnimatePresence>
    </>
  )
}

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
import { unlock } from './achievements'
import { showCollection } from './achievements/store'

export default function App() {
  const [game, setGame] = useState<Activity | null>(null)
  const [sound, setSound] = useState(false)
  const [toast, setToast] = useState('')
  const [lives, setLives] = useState(3)
  const [shades, setShades] = useState(false)
  const logo = useRef({ clicks: 0, last: 0 })

  useEffect(() => {
    // Preserve bookmarks from when the three secrets shared a gallery.
    function followBookmark(event?: HashChangeEvent) {
      if (!location.hash) return
      if (['#laboratorio', '#projeto-beat', '#projeto-orbit'].includes(location.hash)) {
        history.replaceState(history.state, '', location.pathname + location.search)
        showCollection(true)
        return
      }
      const memoryBookmark = location.hash === '#projeto-memory'
      if (memoryBookmark) history.replaceState(history.state, '', '#equipe')
      // Let native anchor navigation handle subsequent clicks and smooth scrolling.
      if (memoryBookmark || (!event && window.scrollY === 0)) {
        document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: event ? 'auto' : 'instant' })
      }
    }
    followBookmark()
    window.addEventListener('hashchange', followBookmark)
    return () => window.removeEventListener('hashchange', followBookmark)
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
    if (lives === 1 && !unlock('hearts')) setToast('Óbito registrado com sucesso.')
  }

  const toggleShades = useCallback(() => {
    if (sound) effect('win')
    unlock('shades')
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
    function checkCode(e: KeyboardEvent) {
      if (e.ctrlKey || e.altKey || e.metaKey || document.querySelector('dialog[open]')) return
      if (e.target instanceof HTMLElement && e.target.matches('input, textarea, [contenteditable]')) return
      const arrows: Record<string, string> = { ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→' }
      keys = (keys + (arrows[e.key] || e.key.toLowerCase())).slice(-code.length)
      if (keys === code) {
        document.getElementById('inicio')?.scrollIntoView()
        toggleShades()
      }
    }
    window.addEventListener('keydown', checkCode)
    return () => window.removeEventListener('keydown', checkCode)
  }, [game, toggleShades])

  function open(activity: Activity) {
    if (sound) effect('start')
    if (activity === 'arcade') unlock('arcade')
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
        <Studio onCircuit={() => open('circuit')}/>
        <Projects onMember={goToMember}/>
        <CreativeProcess/>
        <Workshop/>
        <History/>
        <Team onMemory={() => open('memory')}/>
      </main>
      <Footer playing={game !== null} notify={setToast} onPostage={() => open('airmail')}/>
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

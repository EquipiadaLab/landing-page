import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { Header, Hero } from './Hero'
import { Studio, Footer } from './Sections'
import Team, { goToMember } from './Team'
import Projects from './Portfolio'
import Workshop from './Workshop'
import { CreativeProcess, History } from './Story'
import { Heart } from './Brand'
import GameDialog from './games/GameDialog'
import type { Activity } from './content'
import { effect } from './audio'
import { ShowControls, useShow } from './rockstar/show'
import { unlock } from './achievements'
import { showCollection } from './achievements/store'

export default function App() {
  const { t } = useTranslation()
  const [game, setGame] = useState<Activity | null>(null)
  const show = useShow(game !== null)
  const { sound, audio: onSound, notice: toast, setNotice: setToast, rock, toggle } = show
  const [lives, setLives] = useState(3)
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
    if (lives !== 0) return
    const timer = setTimeout(() => setLives(3), 2650)
    return () => clearTimeout(timer)
  }, [lives])

  function onHeart() {
    if (!lives) return
    if (sound) effect(lives === 1 ? 'win' : 'oops')
    setLives(lives - 1)
    if (lives === 1 && !unlock('hearts')) setToast(t('hero.deathToast'))
  }

  const toggleRockstar = useCallback(() => {
    unlock('shades')
    toggle()
  }, [toggle])

  // Let pending arrow-key scrolling settle before revealing the new header.
  useEffect(() => {
    if (show.change === (rock ? 'enter' : 'leave')) window.scrollTo({ top: 0, behavior: 'instant' })
  }, [show.change, rock])

  function onLogo() {
    const now = Date.now()
    if (now - logo.current.last > 1500) logo.current.clicks = 0
    logo.current.last = now
    logo.current.clicks++
    if (logo.current.clicks === 5) {
      logo.current.clicks = 0
      toggleRockstar()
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
        window.scrollTo({ top: 0, behavior: 'instant' })
        toggleRockstar()
      }
    }
    window.addEventListener('keydown', checkCode)
    return () => window.removeEventListener('keydown', checkCode)
  }, [game, toggleRockstar])

  function open(activity: Activity) {
    if (sound) effect('start')
    if (activity === 'arcade') unlock('arcade')
    setToast('')
    setGame(activity)
  }

  return (
    <>
      <main className={rock ? 'rockstar' : undefined} data-solo={show.change}>
        <Header sound={sound} onLogo={onLogo} onSound={onSound}/>
        <Hero lives={lives} onHeart={onHeart} onPlay={() => open('arcade')}
          controls={rock && <ShowControls {...show}/>}/>
        <Studio onCircuit={() => open('circuit')}/>
        <Projects onMember={goToMember}/>
        <CreativeProcess/>
        <Workshop rock={rock}/>
        <History/>
        <Team onMemory={() => open('memory')}/>
      </main>
      <Footer playing={game !== null || !!show.change} notify={setToast} onPostage={() => open('airmail')}/>
      {show.curtain}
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

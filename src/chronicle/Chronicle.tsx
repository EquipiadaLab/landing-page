import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, Rewind } from 'lucide-react'
import { motion, useReducedMotion } from 'framer-motion'
import { Brand, Burst, Heart } from '../Brand'
import { Achievements, unlock } from '../achievements'
import { readNumber, saveNumber } from '../storage'
import { chapterFromHash, memories, visitChapter } from './chapters'
import Television from './Television'

const last = memories.length - 1
const ease = [.19, .89, .23, 1] as const

export default function Chronicle() {
  const [current, setCurrent] = useState(() => chapterFromHash(location.hash))
  const visited = useRef(0)
  const [rewinding, rewind] = useState(false)
  const reduce = useReducedMotion()
  const item = memories[current]

  function go(index: number, back = false) {
    const chapter = (index + memories.length) % memories.length
    rewind(back)
    setCurrent(chapter)
    history.replaceState(history.state, '', '#' + memories[chapter].id)
    if (window.scrollY > 76) window.scrollTo({ top: 0, behavior: reduce ? 'instant' : 'smooth' })
  }

  useEffect(() => {
    const onHash = () => {
      setCurrent(chapterFromHash(location.hash))
      rewind(false)
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.defaultPrevented || document.querySelector('dialog[open]')) return
      if (event.key === 'Escape') rewind(false)
      if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return
      event.preventDefault()
      const step = event.key === 'ArrowRight' ? 1 : -1
      const index = (current + step + memories.length) % memories.length
      go(index)
      if ((event.target as Element)?.closest('.tape-chapters')) {
        document.querySelectorAll<HTMLButtonElement>('.tape-chapters button')[index]?.focus()
      }
    }
    window.addEventListener('hashchange', onHash)
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('hashchange', onHash)
      window.removeEventListener('keydown', onKey)
    }
  }, [current, reduce])

  useEffect(() => {
    document.title = item.label + ' · Linha do tempo | Equipiada Interactive'
    if (rewinding) {
      unlock('rewind')
      const timeout = setTimeout(() => rewind(false), 2800)
      return () => clearTimeout(timeout)
    }
    const saved = readNumber('chapters')
    const { seen, complete } = visitChapter(visited.current | saved, current)
    visited.current = seen
    if (saved !== seen) saveNumber('chapters', seen)
    if (complete) unlock('timeline')
  }, [item, current, rewinding])

  const next = () => go(current + 1)
  const previous = () => go(current - 1)

  return (
    <div className="chronicle">
      <header className="tape-header shell">
        <Brand href="./"/>
        <div>
          <Achievements timeline/>
          <a className="pill tape-return" href="./#historia" aria-label="Voltar ao site"><ArrowLeft size={18} strokeWidth={2.4}/><span>Voltar ao site</span></a>
        </div>
      </header>
      <main className="tape-main shell">
        <section className="tape-stage" aria-labelledby="chapter-title">
          <div className="tape-copy">
            <div className="kicker"><Burst/>Linha do tempo <i/><span>0{current + 1} <b>/ 0{memories.length}</b></span></div>
            <div aria-live="polite" aria-atomic="true">
              <motion.div key={item.id} initial={{ opacity: 0, y: 13 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .4, ease }}>
                <h1 id="chapter-title">
                  <span>{item.heading}</span>{' '}
                  <em>{item.accent}
                    <svg viewBox="0 0 310 21" preserveAspectRatio="none" aria-hidden="true">
                      <motion.path d="M5 16Q116 -2 300 5L133 17Q201 9 289 17" stroke="currentColor" strokeWidth="4.7" strokeLinecap="round" strokeLinejoin="round" fill="none"
                        initial={{pathLength: reduce ? 1 : 0}} animate={{pathLength: 1}} transition={{duration: .45, delay: .15, ease}}/>
                    </svg>
                  </em>
                </h1>
                {item.story.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
              </motion.div>
            </div>
          </div>
          <Television chapter={current} rewinding={rewinding} next={next} previous={previous}/>
          <div className="tape-controls">
            {current === last
              ? <a href="./#equipe" className="pill primary">Conheça a equipe <ArrowUpRight size={20} strokeWidth={2.5}/></a>
              : <button type="button" onClick={next} className="pill primary">Próximo capítulo <ArrowRight size={20} strokeWidth={2.5}/></button>}
            <button className="tape-rewind" type="button" onClick={() => go(0, !rewinding)}>
              <Rewind size={17} fill="currentColor"/>{rewinding ? 'Retomar' : 'Rebobinar'}
            </button>
          </div>
        </section>
        <nav className="tape-nav" aria-label="Capítulos da linha do tempo">
          <button type="button" className="circle" onClick={previous} aria-label="Capítulo anterior"><ChevronLeft size={22}/></button>
          <ol className="tape-chapters">
            <li aria-hidden="true" className="tape-line">
              <motion.div initial={false} animate={{scaleX: current / last}} transition={{duration: .44, ease}}/>
              <motion.span initial={false} animate={{left: current / last * 100 + '%'}} transition={{duration: reduce ? 0 : .44, ease}}><Heart/></motion.span>
            </li>
            {memories.map(({id, label, period}, i) =>
              <li key={id}>
                <button type="button" aria-current={current === i ? 'step' : undefined} onClick={() => go(i)} className={current > i ? 'played' : ''}>
                  <i aria-hidden="true"/>
                  <span>{period}</span>
                  <strong>{label}</strong>
                </button>
              </li>
            )}
          </ol>
          <button type="button" className="circle" onClick={next} aria-label="Avançar um capítulo"><ChevronRight size={22}/></button>
        </nav>
      </main>
    </div>
  )
}


import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { ArrowDown, ArrowLeft, ArrowUpRight, ChevronLeft, ChevronRight, Rewind } from 'lucide-react'
import { motion, useMotionValue, useReducedMotion, useScroll, type MotionStyle } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { Brand, Burst, Heart } from '../Brand'
import { Achievements, unlock } from '../achievements'
import { pageHref } from '../i18n'
import LanguageSwitch from '../i18n/LanguageSwitch'
import { readNumber, saveNumber } from '../storage'
import { chapterFromHash, memories, visitChapter, type Chapter } from './chapters'
import Album from './Album'
import Television from './Television'
import { ShowControls, Sound, useShow } from '../rockstar/show'

function updateChapterHash(index: number) {
  const hash = '#' + memories[index].id
  if (location.hash !== hash) history.replaceState(history.state, '', hash)
}

const last = memories.length - 1
const ease = [.19, .89, .23, 1] as const

export default function Chronicle() {
  const { t, i18n } = useTranslation()
  const show = useShow()
  const [current, setCurrent] = useState(() => chapterFromHash(location.hash))
  const visited = useRef(0)
  const [rewinding, rewind] = useState(false)
  const reduce = useReducedMotion()
  const localizedMemories = useMemo<Chapter[]>(() => memories.map(chapter => ({
    ...chapter,
    period: t(`chronicle.chapters.${chapter.id}.period`, { defaultValue: chapter.period }),
    label: t(`chronicle.chapters.${chapter.id}.label`, { defaultValue: chapter.label }),
    tape: t(`chronicle.chapters.${chapter.id}.tape`, { defaultValue: chapter.tape }),
    heading: t(`chronicle.chapters.${chapter.id}.heading`, { defaultValue: chapter.heading }),
    accent: t(`chronicle.chapters.${chapter.id}.accent`, { defaultValue: chapter.accent }),
    intro: t(`chronicle.chapters.${chapter.id}.intro`, { defaultValue: chapter.intro }),
    scene: t(`chronicle.chapters.${chapter.id}.scene`, { defaultValue: chapter.scene }),
    moments: chapter.moments.map((moment, m) => ({
      ...moment,
      date: t(`chronicle.chapters.${chapter.id}.moments.${m}.date`, { defaultValue: moment.date }),
      title: t(`chronicle.chapters.${chapter.id}.moments.${m}.title`, { defaultValue: moment.title }),
      story: moment.story.map((paragraph, s) =>
        t(`chronicle.chapters.${chapter.id}.moments.${m}.story.${s}`, { defaultValue: paragraph }),
      ),
      photos: moment.photos.map((photo, p) => ({
        ...photo,
        caption: t(`chronicle.chapters.${chapter.id}.moments.${m}.photos.${p}.caption`, { defaultValue: photo.caption }),
        alt: photo.alt
          ? t(`chronicle.chapters.${chapter.id}.moments.${m}.photos.${p}.alt`, { defaultValue: photo.alt })
          : undefined,
      })),
    })),
  })), [t, i18n.resolvedLanguage])
  const item = localizedMemories[current]
  const cover = useRef<HTMLDivElement>(null)
  const fold = useMotionValue(0)
  const { scrollYProgress } = useScroll()
  const [docked, setDocked] = useState(false)

  const destination = useRef<HTMLElement | null>(null)

  // Scrolling the whole cover out of view leaves just the index pinned.
  // Measure the untransformed cover, so resizing can't feed back into the fold.
  useLayoutEffect(() => {
    const face = cover.current!
    const chapters = memories.map(({ id }) => document.getElementById(id)!)
    let distance = face.offsetHeight
    const indexBar = document.querySelector<HTMLElement>('.tape-nav')!

    function cancelJump() {
      destination.current = null
    }

    function openLink() {
      const index = chapterFromHash(location.hash)
      if (location.hash !== '#' + memories[index].id) return
      cancelJump()
      rewind(false)
      setCurrent(index)
      chapters[index].scrollIntoView({ behavior: 'instant' })
    }

    function trackChapter() {
      const marker = Math.max(130, Math.min(innerHeight * .4, 300))
      const active = chapters.filter(section => section.getBoundingClientRect().top <= marker).length - 1
      if (active < 0) return
      setCurrent(active)
      updateChapterHash(active)
      rewind(false)
    }

    function sync() {
      const t = Math.min(1, Math.max(0, window.scrollY / distance))
      const progress = reduce ? Number(t >= .99) : t
      fold.set(progress)
      setDocked(progress >= .42)
      // Follow a requested jump all the way to its destination, including on
      // slow frames. Manual input immediately hands control back to the reader.
      const target = destination.current
      if (target) {
        const gap = target === face ? window.scrollY : target.getBoundingClientRect().top - indexBar.offsetHeight
        if (Math.abs(gap) > 2) return
        cancelJump()
      }
      trackChapter()
    }

    const observer = new ResizeObserver(() => {
      distance = face.offsetHeight
      sync()
    })
    observer.observe(face)
    openLink()
    sync()
    const interruptions = ['wheel', 'pointerdown', 'touchstart', 'keydown', 'resize']
    interruptions.forEach(event => window.addEventListener(event, cancelJump, { passive: true }))
    window.addEventListener('scroll', sync, { passive: true })
    window.addEventListener('hashchange', openLink)
    return () => {
      interruptions.forEach(event => window.removeEventListener(event, cancelJump))
      observer.disconnect()
      window.removeEventListener('scroll', sync)
      window.removeEventListener('hashchange', openLink)
    }
  }, [fold, reduce])

  function go(index: number, read = false) {
    const chapter = (index + memories.length) % memories.length
    rewind(false)
    setCurrent(chapter)
    updateChapterHash(chapter)
    if (read) {
      destination.current = document.getElementById(memories[chapter].id)
      destination.current?.scrollIntoView()
    }
  }

  function rewindTape() {
    destination.current = window.scrollY > 0 ? cover.current : null
    window.scrollTo({ top: 0, behavior: reduce ? 'instant' : 'smooth' })
    setCurrent(0)
    rewind(!rewinding)
    history.replaceState(history.state, '', location.pathname + location.search)
  }

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.defaultPrevented || document.querySelector('dialog[open]')) return
      if (event.key === 'Escape') rewind(false)
      if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return
      event.preventDefault()
      const step = event.key === 'ArrowRight' ? 1 : -1
      const index = (current + step + memories.length) % memories.length
      const onIndex = (event.target as Element)?.closest('.tape-chapters')
      go(index, !!onIndex || docked)
      if (onIndex) {
        document.querySelectorAll<HTMLButtonElement>('.tape-chapters button')[index]?.focus({ preventScroll: true })
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [current, docked])

  useEffect(() => {
    document.title = t('meta.timelineTitle', { chapter: item.label })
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
  }, [item, current, rewinding, t])

  const next = () => go(current + 1)
  const previous = () => go(current - 1)

  return (
    <div className="chronicle">
      <motion.header className="tape-masthead" style={{ '--fold': fold } as MotionStyle}>
        <div className="tape-face" ref={cover}>
          <div className="tape-header shell" inert={docked}>
            <Brand href={pageHref('./')}/>
            <div>
              <LanguageSwitch/>
              <Achievements timeline/>
              {(show.rock || show.sound) && <Sound sound={show.sound} toggle={show.audio}/>}
              <a className="pill tape-return" href={pageHref('./', '#historia')} aria-label={t('chronicle.backToSite')}><ArrowLeft size={18} strokeWidth={2.4}/><span>{t('chronicle.backToSite')}</span></a>
            </div>
          </div>
          <div className="tape-stage shell">
            <div className="kicker tape-kicker" inert={docked}>
              {show.rock ? <ShowControls {...show}/> : <><Burst/>{t('chronicle.kicker')}</>}
            </div>
            <div className="tape-title" aria-live="polite" aria-atomic="true">
              <motion.h1 key={item.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .34, ease }}>
                <span>{item.heading}</span>{' '}
                <em>{item.accent}
                  <svg viewBox="0 0 310 21" preserveAspectRatio="none" aria-hidden="true">
                    <motion.path d="M5 16Q116 -2 300 5L133 17Q201 9 289 17" stroke="currentColor" strokeWidth="4.7" strokeLinecap="round" strokeLinejoin="round" fill="none"
                      initial={{pathLength: reduce ? 1 : 0}} animate={{pathLength: 1}} transition={{duration: .45, delay: .15, ease}}/>
                  </svg>
                </em>
              </motion.h1>
            </div>
            <div className="tape-set">
              <div inert={docked}>
                <Television chapter={current} item={item} rewinding={rewinding} next={next} previous={previous}/>
              </div>
              {docked && <button type="button" className="mini-rewind" aria-label={t('chronicle.miniRewindAria')} onClick={rewindTape}/>}
            </div>
            <div className="tape-controls" inert={docked}>
              <button type="button" onClick={() => go(current, true)} className="pill primary">{t('chronicle.readChapter')} <ArrowDown size={19} strokeWidth={2.5}/></button>
              <button className="tape-rewind" type="button" onClick={rewindTape}>
                <Rewind size={17} fill="currentColor"/>{rewinding ? t('chronicle.resume') : t('chronicle.rewind')}
              </button>
            </div>
          </div>
        </div>
        <nav className="tape-nav shell" aria-label={t('chronicle.chaptersNavAria')}>
          <button type="button" className="circle" onClick={() => go(current - 1, true)} aria-label={t('chronicle.prevChapterAria')}><ChevronLeft size={22}/></button>
          <ol className="tape-chapters">
            <li aria-hidden="true" className="tape-line">
              <motion.div initial={false} animate={{scaleX: current / last}} transition={{duration: .44, ease}}/>
              <motion.span initial={false} animate={{left: current / last * 100 + '%'}} transition={{duration: reduce ? 0 : .44, ease}}><Heart/></motion.span>
            </li>
            {localizedMemories.map(({id, label, period, intro}, i) =>
              <li key={id}>
                <button type="button" aria-description={intro} aria-current={current === i ? 'step' : undefined} onClick={() => go(i, true)} className={current > i ? 'played' : ''}>
                  <i aria-hidden="true"/>
                  <span>{period}</span>
                  <strong>{label}</strong>
                </button>
              </li>
            )}
          </ol>
          <button type="button" className="circle" onClick={() => go(current + 1, true)} aria-label={t('chronicle.nextChapterAria')}><ChevronRight size={22}/></button>
        </nav>
        <motion.div className="tape-reading" aria-hidden="true" style={{ scaleX: scrollYProgress }}/>
      </motion.header>
      <main className="tape-main">
        {localizedMemories.map((chapter, index) => <Album key={chapter.id} chapter={chapter} index={index}/>)}
        <div className="tape-end shell">
          <button type="button" className="tape-rewind" onClick={rewindTape}><Rewind size={17} fill="currentColor"/>{t('chronicle.rewind')}</button>
          <a href={pageHref('./', '#equipe')} className="pill primary">{t('chronicle.meetTeam')} <ArrowUpRight size={19}/></a>
        </div>
      </main>
      {show.notice && <div role="status" className="toast">{show.notice}</div>}
      {show.curtain}
    </div>
  )
}


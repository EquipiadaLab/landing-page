import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { ArrowDown, ArrowUpRight, Menu, X } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import { CollectionButton } from './achievements'
import Mascot from './art/Mascot'
import { Brand, Burst, Heart } from './Brand'
import LanguageSwitch from './i18n/LanguageSwitch'
import { Sound } from './rockstar/show'

const nav = [
  ['inicio', 'nav.home'],
  ['estudio', 'nav.studio'],
  ['projetos', 'nav.projects'],
  ['processo', 'nav.process'],
  ['bastidores', 'nav.backstage'],
  ['historia', 'nav.history'],
  ['equipe', 'nav.team'],
] as const

interface HeaderProps {
  sound: boolean
  onSound: () => void
  onLogo: () => void
}

export function Header({ sound, onSound, onLogo }: HeaderProps) {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState('inicio')
  const [compact, setCompact] = useState(false)
  const { scrollYProgress } = useScroll()
  const trigger = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const sections = Array.from(document.querySelectorAll<HTMLElement>('main > section[id], #guia, #contato'))
    function update() {
      const bottom = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 4
      const current = sections.filter(el => el.getBoundingClientRect().top <= Math.min(innerHeight * .38, 340))
      const section = current.at(-1)?.id
      setActive(bottom || section === 'guia' ? 'contato' : section ?? 'inicio')
      setCompact(window.scrollY > 40)
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])
  useEffect(() => {
    if (!open) return
    function close(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false)
        trigger.current?.focus()
      }
    }
    window.addEventListener('keydown', close)
    return () => window.removeEventListener('keydown', close)
  }, [open])

  return (
    <header className={compact || open ? 'topbar compact' : 'topbar'} onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false) }}>
      <div className="site-header shell">
      <Brand onClick={() => { onLogo(); setOpen(false) }}/>
      <nav aria-label={t('nav.mainAria')} className="desktop-nav">
        {nav.map(([id, key]) => <a key={id} href={'#' + id} aria-current={active === id ? 'location' : undefined}>{t(key)}</a>)}
      </nav>
      <div className="header-actions">
        <LanguageSwitch/>
        <CollectionButton compact/>
        <Sound sound={sound} toggle={onSound} />
        <a className="pill contact-link" aria-current={active === 'contato' ? 'location' : undefined} href="#contato" onClick={() => setOpen(false)}>{t('nav.talkCta')} <ArrowUpRight size={19} strokeWidth={2.5}/></a>
        <button className="circle toggle-menu" ref={trigger} onClick={() => setOpen(!open)} aria-label={open ? t('nav.closeMenu') : t('nav.openMenu')} aria-expanded={open}>
          {open ? <X/> : <Menu/>}
        </button>
      </div>
      <AnimatePresence>
        {open && (
          <motion.nav className="mobile-nav" aria-label={t('nav.mobileAria')} initial={{opacity: 0, y: -16}} animate={{opacity: 1, y: 0}} exit={{opacity: 0, y: -16}} transition={{duration: .2}}>
            {[...nav, ['contato', 'nav.contact'] as const, ['redes', 'nav.channels'] as const].map(([id, key]) =>
              <a key={id} href={'#' + id} aria-current={active === id ? 'location' : undefined} onClick={() => setOpen(false)}>{t(key)}<ArrowUpRight/></a>
            )}
          </motion.nav>
        )}
      </AnimatePresence>
      </div>
      <motion.span className="scroll-line" style={{ scaleX: scrollYProgress }}/>
    </header>
  )
}

const ribbon = [
  ['marquee.interactive', 'processo'],
  ['marquee.gameDesign', 'equipe-1'], ['marquee.digitalArt', 'equipe-3'],
  ['marquee.technology', 'equipe-2'], ['marquee.cybersecurity', 'projetos'], ['marquee.software', 'projetos'],
] as const
function Marquee() {
  const { t } = useTranslation()
  const reduced = useReducedMotion()
  const { scrollY } = useScroll()
  const offset = useTransform(scrollY, [0, 1200], [0, -235])
  return (
    <div className="marquee" aria-hidden="true">
      <motion.div style={{ x: reduced ? 0 : offset }}>
        <div className="marquee-runner">
          {[0, 1, 2].map(n => <div key={n}>{ribbon.map(([key, target]) =>
            <span key={key}><a href={'#' + target} tabIndex={-1}>{t(key)}</a><Burst/></span>
          )}</div>)}
        </div>
      </motion.div>
    </div>
  )
}

const entry = (delay: number) => ({
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: .55, delay, ease: [.2, .78, .33, 1] as const },
})

interface HeroProps {
  controls: ReactNode
  lives: number
  onHeart: () => void
  onPlay: () => void
}

function HeroAccent({ children }: { children?: ReactNode }) {
  return (
    <em>{children}<svg aria-hidden="true" viewBox="0 0 256 30" preserveAspectRatio="none">
      <motion.path d="M4 22Q106 -2 250 9Q116 9 27 26Q99 10 212 22" stroke="#9747FF" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" fill="none" initial={{pathLength: 0}} animate={{pathLength: 1}} transition={{delay: .4, duration: .55}}/>
    </svg></em>
  )
}

export function Hero({ lives, onHeart, onPlay, controls }: HeroProps) {
  const { t } = useTranslation()
  return (
    <section id="inicio" aria-labelledby="hero-title" className="hero">
      <div className="hero-grid shell">
        <div className="hero-content">
          <motion.div className="kicker hero-kicker" {...entry(0)}>
            <button className="hearts" onClick={onHeart} aria-label={t('hero.extraLivesAria', { lives })}>
              {[0, 1, 2].map(i => <Heart empty={i >= lives} key={i}/>)}
            </button>
            {controls || t('hero.kicker')}
          </motion.div>
          <h1 id="hero-title">
            <motion.span {...entry(.04)}>{t('hero.titleLine1')}</motion.span>{' '}
            <motion.span {...entry(.11)}><Trans i18nKey="hero.titleLine2" components={{ accent: <HeroAccent/> }}/></motion.span>
          </h1>
          <motion.p {...entry(.18)}><Trans i18nKey="hero.subtitle" components={{ brand: <strong/> }}/></motion.p>
          <motion.div className="hero-actions" {...entry(.23)}>
            <a href="#projetos" className="pill primary">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M7 5h10q3 0 4 4l2 8c.5 3-2.5 4.1-4.5 2l-3.2-3.5H8.7L5.5 19c-2 2.1-5 1-4.5-2l2-8q1-4 4-4Z" fill="currentColor"/>
                <path d="M5.6 10.4h4.5m-2.25-2.25v4.5M15 11.4h.1m2.4-2h.1" stroke="var(--color-primary)" strokeWidth="2" strokeLinecap="round"/>
              </svg>
              {t('hero.ctaProjects')}
            </a>
            <a href="#historia" className="story-link">{t('hero.ctaStory')} <ArrowDown size={18} strokeWidth={2.4}/></a>
          </motion.div>
        </div>
        <Mascot onPlay={onPlay} rock={Boolean(controls)}/>
      </div>
      <Marquee/>
    </section>
  )
}

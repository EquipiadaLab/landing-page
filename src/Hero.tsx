import { useState, useEffect, useRef } from 'react'
import { ArrowDown, ArrowUpRight, Menu, X } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { Brand, Burst, Heart } from './Brand'
import Mascot from './art/Mascot'
import { CollectionButton } from './achievements'

const nav = [
  ['inicio', 'Início'],
  ['estudio', 'O estúdio'],
  ['projetos', 'Projetos'],
  ['processo', 'Processo'],
  ['bastidores', 'Bastidores'],
  ['historia', 'Linha do tempo'],
  ['equipe', 'Equipe'],
]

const destination = (id: string) => id === 'historia' ? './linha-do-tempo.html' : '#' + id

export function Sound({ sound, toggle }: { sound: boolean; toggle: () => void }) {
  const label = sound ? 'Desativar som' : 'Ativar som'
  return (
    <button type="button" className={'sound circle ' + (sound ? 'on' : '')} aria-pressed={sound} aria-label={label} title={label} onClick={toggle}>
      {[5, 12, 18, 9, 14, 5].map((height, i) => <span key={i} style={{ height, animationDelay: `-${i * 0.17}s` }}/>)}
    </button>
  )
}

interface HeaderProps {
  sound: boolean
  onSound: () => void
  onLogo: () => void
}

export function Header({ sound, onSound, onLogo }: HeaderProps) {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState('inicio')
  const [compact, setCompact] = useState(false)
  const { scrollYProgress } = useScroll()
  const trigger = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const sections = [...nav.map(([id]) => id), 'guia', 'contato'].map(id => document.getElementById(id)!)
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
      <nav aria-label="Navegação principal" className="desktop-nav">
        {nav.map(([id, label]) => <a key={id} href={destination(id)} aria-current={active === id ? 'location' : undefined}>{label}</a>)}
      </nav>
      <div className="header-actions">
        <CollectionButton compact/>
        <Sound sound={sound} toggle={onSound} />
        <a className="pill contact-link" aria-current={active === 'contato' ? 'location' : undefined} href="#contato" onClick={() => setOpen(false)}>Vamos conversar <ArrowUpRight size={19} strokeWidth={2.5}/></a>
        <button className="circle toggle-menu" ref={trigger} onClick={() => setOpen(!open)} aria-label={open ? 'Fechar menu' : 'Abrir menu'} aria-expanded={open}>
          {open ? <X/> : <Menu/>}
        </button>
      </div>
      <AnimatePresence>
        {open && (
          <motion.nav className="mobile-nav" aria-label="Menu móvel" initial={{opacity: 0, y: -16}} animate={{opacity: 1, y: 0}} exit={{opacity: 0, y: -16}} transition={{duration: .2}}>
            {[...nav, ['contato', 'Contato'], ['redes', 'Redes e vitrines']].map(([id, label]) =>
              <a key={id} href={destination(id)} aria-current={active === id ? 'location' : undefined} onClick={() => setOpen(false)}>{label}<ArrowUpRight/></a>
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
  ['Jogos', 'projeto-hermes'], ['Experiências interativas', 'processo'],
  ['Game design', 'equipe-1'], ['Arte digital', 'equipe-3'],
  ['Tecnologia', 'equipe-2'], ['Animação', 'bastidores'], ['Som', 'equipe-4'],
]
function Marquee() {
  const reduced = useReducedMotion()
  const { scrollY } = useScroll()
  const offset = useTransform(scrollY, [0, 1200], [0, -235])
  return (
    <div className="marquee" aria-hidden="true">
      <motion.div style={{ x: reduced ? 0 : offset }}>
        <div className="marquee-runner">
          {[0, 1, 2].map(n => <div key={n}>{ribbon.map(([item, target]) =>
            <span key={item}><a href={'#' + target} tabIndex={-1}>{item}</a><Burst/></span>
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
  lives: number
  onHeart: () => void
  onPlay: () => void
}

export function Hero({ lives, onHeart, onPlay }: HeroProps) {
  return (
    <section id="inicio" aria-labelledby="hero-title" className="hero">
      <div className="hero-grid shell">
        <div className="hero-content">
          <motion.div className="kicker hero-kicker" {...entry(0)}>
            <button className="hearts" onClick={onHeart} aria-label={`Vidas extras, ${lives} de 3`}>
              {[0, 1, 2].map(i => <Heart empty={i >= lives} key={i}/>)}
            </button>
            Estúdio independente
          </motion.div>
          <h1 id="hero-title">
            <motion.span {...entry(.04)}>Diversão é</motion.span>{' '}
            <motion.span {...entry(.11)}>Coisa <em>séria.<svg aria-hidden="true" viewBox="0 0 256 30" preserveAspectRatio="none">
              <motion.path d="M4 22Q106 -2 250 9Q116 9 27 26Q99 10 212 22" stroke="#ff3838" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" fill="none" initial={{pathLength: 0}} animate={{pathLength: 1}} transition={{delay: .4, duration: .55}}/>
            </svg></em></motion.span>
          </h1>
          <motion.p {...entry(.18)}>Somos a <strong>Equipiada</strong>. Criamos jogos e experiências interativas que misturam arte, código e som.</motion.p>
          <motion.div className="hero-actions" {...entry(.23)}>
            <a href="#projetos" className="pill primary">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M7 5h10q3 0 4 4l2 8c.5 3-2.5 4.1-4.5 2l-3.2-3.5H8.7L5.5 19c-2 2.1-5 1-4.5-2l2-8q1-4 4-4Z" fill="currentColor"/>
                <path d="M5.6 10.4h4.5m-2.25-2.25v4.5M15 11.4h.1m2.4-2h.1" stroke="var(--color-primary)" strokeWidth="2" strokeLinecap="round"/>
              </svg>
              Ver projetos
            </a>
            <a href="#historia" className="story-link">Nossa história <ArrowDown size={18} strokeWidth={2.4}/></a>
          </motion.div>
        </div>
        <Mascot onPlay={onPlay}/>
      </div>
      <Marquee/>
    </section>
  )
}

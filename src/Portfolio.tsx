import { type PointerEvent, type ReactNode, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { motion, useReducedMotion, useSpring } from 'framer-motion'
import { ArrowDownRight, ArrowUpRight, Github, Plus } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Burst } from './Brand'
import { ProjectScout } from './art/Companion'
import { Spark } from './art/Print'
import { team } from './content'
import { projetos, type Projeto } from './projects'
import mark from '../logos/sem-tipografia.svg'
import './portfolio.css'

interface PortfolioProps {
  onMember: (index: number) => void
}

const tilt = { stiffness: 175, damping: 22 }
const ease = [.18, .7, .24, 1] as const

function Poster({ children }: { children: ReactNode }) {
  const reduce = useReducedMotion()
  const rotateX = useSpring(0, tilt)
  const rotateY = useSpring(0, tilt)

  function point(event: PointerEvent<HTMLSpanElement>) {
    if (reduce || event.pointerType !== 'mouse') return
    const rect = event.currentTarget.getBoundingClientRect()
    rotateX.set((.5 - (event.clientY - rect.top) / rect.height) * 12)
    rotateY.set(((event.clientX - rect.left) / rect.width - .5) * 14)
  }
  function reset() { rotateX.set(0); rotateY.set(0) }
  return (
    <motion.span className="poster" onPointerMove={point} onPointerLeave={reset} onPointerCancel={reset}
      style={{ rotateX, rotateY, transformPerspective: 920 }}>
      {children}
    </motion.span>
  )
}

function Credit({ index, onMember }: { index: number; onMember: PortfolioProps['onMember'] }) {
  const { t } = useTranslation()
  const member = team[index]
  const role = t(`team.members.${index}.role`, { defaultValue: member.role })
  return (
    <button onClick={() => onMember(index)} aria-label={t('projects.creditAria', { name: member.name, role })}>
      <span><small>{role}</small>{member.name}</span>
      <ArrowDownRight size={18}/>
    </button>
  )
}

interface EntryProps {
  index: number
  expanded: boolean
  toggle: () => void
  onMember: PortfolioProps['onMember']
}

function Cover({ work, index }: { work: Projeto; index: number }) {
  const [failed, setFailed] = useState(false)
  const art = work.capa
  if (art === './projetos/pent-ia.svg') {
    return (
      <svg viewBox="0 0 640 360" fill="#101010" aria-hidden="true">
        <use href={art + '#background'}/>
        <use href={art + '#board'}/>
        <g className="chess-move">
          <use href={art + '#knight'}/>
          <use href={art + '#impact'} className="chess-impact"/>
        </g>
        <use href={art + '#glints'} className="cover-glints"/>
      </svg>
    )
  }
  if (art === './projetos/game-logg.svg') {
    return (
      <svg viewBox="0 0 640 360" fill="#101010" aria-hidden="true">
        <use href={art + '#background'}/>
        <use href={art + '#cable'} className="pad-cable"/>
        <use href={art + '#cases'} className="pad-cases"/>
        <use href={art + '#pad'} className="pad-play"/>
        <use href={art + '#glints'} className="cover-glints"/>
        <use href={art + '#impact'} className="pad-impact"/>
      </svg>
    )
  }
  if (art === './projetos/hermes.svg') {
    return (
      <svg viewBox="0 0 640 360" fill="#f8f7f2" aria-hidden="true">
        <use href={art + '#background'}/>
        <use href={art + '#orbit'} className="space-orbit"/>
        <use href={art + '#starfield'} className="space-stars"/>
        <use href={art + '#streaks'} className="space-streaks"/>
        <g className="space-flight">
          <use href={art + '#engine'} className="space-engine"/>
          <use href={art + '#ship'}/>
        </g>
      </svg>
    )
  }
  if (work.capa && !failed) {
    return <img src={work.capa} alt="" loading="lazy" draggable={false} onError={() => setFailed(true)}/>
  }

  // A different cartridge label for each project, even without an uploaded cover.
  const initials = work.titulo.trim().split(/\s+/).slice(0, 3).map(word => word[0]).join('').toUpperCase()
  const red = 'var(--color-primary)'
  const ink = 'var(--color-black)'
  const paper = 'var(--color-white)'
  const dark = index % 2 === 0
  return (
    <svg viewBox="0 0 640 360" aria-hidden="true">
      <rect width="640" height="360" fill={dark ? ink : red}/>
      <g transform="translate(320 180)" fill={dark ? red : ink}>
        {Array.from({ length: 24 }, (_, i) =>
          <path key={i} d="M0 0L-23 -410H20Z" transform={`rotate(${15 * i})`} opacity=".28"/>)}
        <circle r="154"/>
      </g>
      <g transform={`translate(320 180) rotate(${dark ? -11 : 11})`} stroke={ink} strokeWidth="6" strokeLinejoin="round">
        <rect x="-126" y="-132" width="270" height="288" rx="17" fill={ink}/>
        <rect x="-136" y="-142" width="270" height="285" rx="17" fill={paper}/>
        <path d="M-136 -81H134M-102 142V108H100V142M-105 -122H104M-105 -103H104"/>
        <rect x="-107" y="-61" width="211" height="148" rx="8" fill={ink}/>
        <image href={mark} x="-88" y="-16" width="60" height="60"/>
        <text x="33" y="15" textAnchor="middle" dominantBaseline="central" fontSize={initials.length > 2 ? 50 : 71}
          fontFamily="Anton" fill={red} stroke="none">{initials}</text>
        <path d="M-78 109V141M-56 109V141M-34 109V141M-12 109V141M10 109V141M32 109V141M54 109V141M76 109V141"/>
      </g>
      <Spark x={109} y={106} angle={-12} size={70}/>
      <Spark x={516} y={250} angle={9} size={68}/>
      <Spark x={561} y={214} angle={9} size={26}/>
    </svg>
  )
}

function Work({ work, index, expanded, toggle, onMember }: EntryProps & { work: Projeto }) {
  const { t } = useTranslation()
  const { id, titulo, categoria, resumo, status, plataformas, bastidores, repositorios, link, botao, equipe } = work
  const title = t(`projects.items.${id}.titulo`, { defaultValue: titulo })
  const category = t(`projects.items.${id}.categoria`, { defaultValue: categoria })
  const summary = t(`projects.items.${id}.resumo`, { defaultValue: resumo })
  const notes = bastidores ? t(`projects.items.${id}.bastidores`, { defaultValue: bastidores }) : undefined
  const statusLabel = status ? t(`projects.status.${status}`, { defaultValue: status }) : undefined
  const buttonLabel = botao
    ? t(`projects.items.${id}.botao`, { defaultValue: botao })
    : t('projects.defaultButton')
  const credits = [...new Set(equipe)].filter(i => team[i])
  const details = notes
    ? (credits.length ? t('projects.detailsBoth') : t('projects.detailsNotes'))
    : t('projects.detailsTeam')
  const article = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
    if (!expanded || !article.current) return
    const { top, bottom } = article.current.getBoundingClientRect()
    if (top < 72 || bottom > window.innerHeight - 24) {
      article.current.scrollIntoView({ block: 'nearest' })
    }
  }, [expanded])

  return (
    <motion.article ref={article} id={'projeto-' + id} data-project={id} className="folio-work" aria-labelledby={'titulo-' + id}
      initial={{ opacity: 0, y: 22 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: .05 }}
      transition={{ duration: .48, delay: .06 * (index % 3), ease }}>
      <Poster><Cover work={work} index={index}/></Poster>
      <div className="work-copy">
        <div className="work-summary">
          <div className="work-meta">{category}{statusLabel && <strong>{statusLabel}</strong>}</div>
          <h3 id={'titulo-' + id}>{title}</h3>
          <p>{summary}</p>
          {!!plataformas?.length && <span className="work-platforms">{plataformas.join('  /  ')}</span>}
        </div>
        {(link || !!repositorios?.length) && (
          <div className="work-actions">
            {link && <a className="pill work-link" href={link} rel="noreferrer" target="_blank"
              aria-label={t('projects.externalLinkAria', { label: buttonLabel, title })}>
              {buttonLabel} <ArrowUpRight size={18} aria-hidden="true"/>
            </a>}
            {repositorios?.map(({ rotulo, url }, repoIndex) => {
              const repoLabel = t(`projects.items.${id}.repositorios.${repoIndex}`, {
                defaultValue: rotulo === 'Ver no GitHub' ? t('projects.viewOnGithub') : rotulo,
              })
              return (
                <a key={url} className="pill work-link" href={url} rel="noreferrer" target="_blank"
                  aria-label={t(repositorios.length > 1 ? 'projects.repoLinkGithubAria' : 'projects.repoLinkAria', { label: repoLabel, title })}>
                  <Github size={18} aria-hidden="true"/>{repoLabel}<ArrowUpRight size={17} aria-hidden="true"/>
                </a>
              )
            })}
          </div>
        )}
        {(notes || !!credits.length) && (
          <div className="work-details">
            <button className="folio-toggle" aria-expanded={expanded} aria-controls={'notas-' + id}
              onClick={toggle} aria-label={t('projects.detailsAria', { details, title })}>
              {details} <Plus size={18} strokeWidth={2.3}/>
            </button>
            <div id={'notas-' + id} hidden={!expanded}>
              {expanded && (
                <motion.div className="work-notes" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .3, ease }}>
                  {notes && <p>{notes}</p>}
                  {!!credits.length && <div className="folio-credits">
                    {credits.map(i => <Credit key={i} index={i} onMember={onMember}/>)}
                  </div>}
                </motion.div>
              )}
            </div>
          </div>
        )}
      </div>
    </motion.article>
  )
}

function selectedFromHash() {
  return projetos.find(work => '#projeto-' + work.id === location.hash)?.id
}

export default function Portfolio({ onMember }: PortfolioProps) {
  const { t } = useTranslation()
  const [selected, setSelected] = useState(selectedFromHash)

  function toggle(id: string) {
    const next = id === selected ? undefined : id
    history.replaceState(history.state, '', next ? '#projeto-' + next : '#projetos')
    setSelected(next)
  }

  useEffect(() => {
    function readLink() {
      const id = selectedFromHash()
      if (id || location.hash === '#projetos') setSelected(id)
    }
    window.addEventListener('hashchange', readLink)
    return () => window.removeEventListener('hashchange', readLink)
  }, [])

  return (
    <section className="section projects" id="projetos" aria-labelledby="projects-title">
      <div className="shell">
        <motion.div className="section-header" initial={{ opacity: 0, y: 26 }} whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }} transition={{ duration: .55, ease }}>
          <div>
            <div className="kicker"><Burst/>{t('projects.kicker')}</div>
            <h2 id="projects-title">{t('projects.heading')}<em>.</em></h2>
          </div>
          <p>
            {t('projects.intro')}
            <a className="story-link" href="#redes">{t('projects.channelsLink')} <ArrowDownRight size={18} aria-hidden="true"/></a>
          </p>
        </motion.div>
        <div className="gallery folio-grid" data-works={projetos.length}>
          <ProjectScout/>
          {projetos.map((work, index) => (
            <Work key={work.id} work={work} index={index} expanded={work.id === selected}
              toggle={() => toggle(work.id)} onMember={onMember}/>
          ))}
        </div>
      </div>
    </section>
  )
}

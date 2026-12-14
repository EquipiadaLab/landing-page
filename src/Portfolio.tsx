import { type PointerEvent, type ReactNode, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { motion, useReducedMotion, useSpring } from 'framer-motion'
import { ArrowDownRight, ArrowUpRight, Plus } from 'lucide-react'
import { Burst } from './Brand'
import { ProjectScout } from './art/Companion'
import { Spark } from './art/Print'
import { ProjectArt } from './art/ProjectArt'
import { projects as experiments, team, type Activity, type Experiment } from './content'
import { projetos, type Projeto } from './projects'
import mark from '../logos/sem-tipografia.svg'
import './portfolio.css'

interface PortfolioProps {
  open: (activity: Activity) => void
  onMember: (index: number) => void
}

const notes = {
  memory: {
    title: 'Quanto tempo dura um erro?',
    text: 'Quando as cartas são diferentes, elas ficam abertas por 850 milissegundos. Quem joga pode guardar as duas posições para a próxima rodada. Por isso, contamos as tentativas e deixamos o cronômetro de fora.',
  },
  beat: {
    title: 'Como desenhar uma batida?',
    text: 'Cada coluna da grade marca um instante. Os sons na mesma coluna tocam juntos e, na oitava, o ciclo recomeça. Dá para trocar uma única nota enquanto a música toca e ouvir o efeito na volta seguinte.',
  },
  orbit: {
    title: 'Quantas curvas cabem num gesto?',
    text: 'O desenho nasce de uma elipse repetida 64 vezes ao redor de um ponto. Arraste para os lados para mudar a inclinação das curvas. Suba e desça para abrir ou fechar os espaços entre elas.',
  },
} satisfies Record<Experiment, { title: string; text: string }>

// Each diagram isolates the decision described in the accompanying note.
function Diagram({ id }: { id: Experiment }) {
  return (
    <svg className="folio-diagram" viewBox="0 0 240 140" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="3">
      {id === 'memory' && (
        <g strokeLinejoin="round">
          <g transform="rotate(-9 72 58)">
            <rect x="37" y="10" width="70" height="93" rx="10" fill="var(--color-white)"/>
            <path d="M72 46C57 27 35 48 72 75C109 48 87 27 72 46Z" fill="var(--color-primary)"/>
          </g>
          <g transform="rotate(9 168 58)">
            <rect x="133" y="10" width="70" height="93" rx="10" fill="var(--color-white)"/>
            <path d="M149 54a19 19 0 1 1 38 0q0 11-9 15v8h-20v-8q-9-4-9-15Z"/>
            <path d="M164 71v6m8-6v6"/><circle cx="161" cy="55" r="3" fill="currentColor"/><circle cx="175" cy="55" r="3" fill="currentColor"/>
          </g>
          <path d="M39 125H201M39 119v12m162-12v12" strokeWidth="2"/>
          <path className="folio-timer" d="M39 125H201" stroke="var(--color-primary)" strokeWidth="5" pathLength="1"/>
        </g>
      )}
      {id === 'beat' && (
        <g transform="translate(10 16)">
          {['10001000','00100010','01010101','10001101'].map((track, row) =>
            [...track].map((step, column) => (
              <rect key={row * 8 + column} x={28 * column} y={28 * row} width="21" height="21" rx="3"
                strokeWidth="1.6" fill={step === '1' ? 'currentColor' : 'none'}/>
            )))}
          <rect className="folio-playhead" x="-2" y="-6" width="25" height="117" stroke="var(--color-primary)" rx="4"/>
        </g>
      )}
      {id === 'orbit' && (
        <g transform="translate(120 70)" strokeWidth=".85">
          {Array.from({ length: 64 }, (_, i) =>
            <ellipse key={i} cx="37" rx="24" ry="38" transform={`rotate(${i * 360 / 64})`} />
          )}
          <ellipse className="folio-ellipse" cx="37" rx="24" ry="38" stroke="var(--color-primary)" strokeWidth="4"/>
        </g>
      )}
    </svg>
  )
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
  const member = team[index]
  return (
    <button onClick={() => onMember(index)} aria-label={`Ver perfil de ${member.name}, ${member.role}`}>
      <span><small>{member.role}</small>{member.name}</span>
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

interface PieceProps extends EntryProps {
  project: typeof experiments[number]
  open: PortfolioProps['open']
}

function Piece({ project: { id, title, category }, index, expanded, toggle, open, onMember }: PieceProps) {
  const panel = useRef<HTMLDivElement>(null)
  const titleRef = useRef<HTMLSpanElement>(null)
  const note = notes[id]

  // Measure after the previous note has collapsed, particularly in the mobile list.
  useLayoutEffect(() => {
    if (!expanded || !panel.current || !titleRef.current) return
    const { bottom } = panel.current.getBoundingClientRect()
    const { top } = titleRef.current.getBoundingClientRect()
    if (top < 72 || top > window.innerHeight || bottom - top > window.innerHeight - 120) {
      titleRef.current.scrollIntoView({ block: 'start' })
    } else if (bottom > window.innerHeight - 24) {
      panel.current.scrollIntoView({ block: 'nearest' })
    }
  }, [expanded])

  return (
    <>
      <motion.div
        className="folio-piece"
        data-project={id}
        initial={{ opacity: 0, y: 22 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: .08 }}
        transition={{ duration: .5, delay: .07 * index, ease }}
      >
        <button className={'project ' + id} onClick={() => open(id)} aria-label={`Experimentar ${title}, ${category}`} aria-haspopup="dialog">
          <Poster>
            <ProjectArt id={id}/>
            <span className="folio-invite" aria-hidden="true">Experimentar</span>
          </Poster>
          <span className="project-title" id={'projeto-' + id} ref={titleRef}>
            <span><b>{title}</b><small>{category}</small></span>
            <span className="circle"><ArrowUpRight strokeWidth={2.3}/></span>
          </span>
        </button>
        <button className="folio-toggle" aria-expanded={expanded} aria-controls={'notas-' + id}
          aria-label={'Notas de criação de ' + title} onClick={toggle}>
          Notas de criação <Plus size={18} strokeWidth={2.3}/>
        </button>
      </motion.div>
      <div className="folio-notes" ref={panel} id={'notas-' + id} role="region" aria-label={'Notas de criação de ' + title} hidden={!expanded}>
        {expanded && (
          <motion.div className="folio-spread" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .34, ease }}>
            <Diagram id={id}/>
            <div className="folio-text">
              <h3>{note.title}</h3>
              <p>{note.text}</p>
            </div>
            <div className="folio-credits">
              {team.map((member, i) => member.project === id && (
                <Credit key={i} index={i} onMember={onMember}/>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </>
  )
}

function Cover({ work, index }: { work: Projeto; index: number }) {
  const [failed, setFailed] = useState(false)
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
  const { id, titulo, categoria, resumo, status, plataformas, bastidores, link, botao, equipe } = work
  const credits = [...new Set(equipe)].filter(i => team[i])
  const details = bastidores ? (credits.length ? 'Bastidores e equipe' : 'Bastidores') : 'Equipe'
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
        <div className="work-meta">{categoria}{status && <strong>{status}</strong>}</div>
        <h3 id={'titulo-' + id}>{titulo}</h3>
        <p>{resumo}</p>
        {!!plataformas?.length && <span className="work-platforms">{plataformas.join('  /  ')}</span>}
        {link && <a className="pill work-link" href={link} rel="noreferrer" target="_blank"
          aria-label={`${botao || 'Ver projeto'} · ${titulo} (abre em outra aba)`}>
          {botao || 'Ver projeto'} <ArrowUpRight size={19} aria-hidden="true"/>
        </a>}
        {(bastidores || !!credits.length) && (
          <>
            <button className="folio-toggle" aria-expanded={expanded} aria-controls={'notas-' + id}
              onClick={toggle} aria-label={details + ' de ' + titulo}>
              {details} <Plus size={18} strokeWidth={2.3}/>
            </button>
            <div id={'notas-' + id} hidden={!expanded}>
              {expanded && (
                <motion.div className="work-notes" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .3, ease }}>
                  {bastidores && <p>{bastidores}</p>}
                  {!!credits.length && <div className="folio-credits">
                    {credits.map(i => <Credit key={i} index={i} onMember={onMember}/>)}
                  </div>}
                </motion.div>
              )}
            </div>
          </>
        )}
      </div>
    </motion.article>
  )
}

const hasWorks = projetos.length > 0

function currentView() {
  const hash = location.hash
  const demo = experiments.find(p => '#projeto-' + p.id === hash)
  const work = projetos.find(p => '#projeto-' + p.id === hash)
  return {
    lab: !hasWorks || hash === '#laboratorio' || Boolean(demo),
    selected: demo?.id ?? work?.id,
  }
}

export default function Portfolio({ open, onMember }: PortfolioProps) {
  const [{ lab, selected }, setView] = useState(currentView)

  function show(nextLab: boolean, id?: string) {
    const hash = id ? '#projeto-' + id : nextLab ? '#laboratorio' : '#projetos'
    history.replaceState(history.state, '', hash)
    setView({ lab: nextLab, selected: id })
  }

  function entry(id: string, index: number): EntryProps {
    return { index, expanded: id === selected, toggle: () => show(lab, id === selected ? undefined : id), onMember }
  }

  useEffect(() => {
    function readLink() {
      const view = currentView()
      if (view.selected || location.hash === '#laboratorio' || location.hash === '#projetos') setView(view)
    }
    window.addEventListener('hashchange', readLink)
    return () => window.removeEventListener('hashchange', readLink)
  }, [])

  return (
    <section className="section projects" id="projetos" aria-labelledby="projects-title">
      <span id="laboratorio" aria-hidden="true"/>
      <div className="shell">
        <motion.div className="section-header" initial={{ opacity: 0, y: 26 }} whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }} transition={{ duration: .55, ease }}>
          <div>
            {hasWorks ? (
              <div className="folio-switch" role="group" aria-label="Coleção de projetos">
                <button aria-pressed={!lab} onClick={() => show(false)}>Portfólio</button>
                <button aria-pressed={lab} onClick={() => show(true)}>Laboratório</button>
              </div>
            ) : <div className="kicker"><Burst/>Laboratório</div>}
            <h2 id="projects-title">Nossos projetos<em>.</em></h2>
          </div>
          <p aria-live="polite">{lab
            ? 'Teste os três experimentos do estúdio no navegador e conheça as decisões de arte, som e design por trás de cada um.'
            : 'Conheça os jogos e as experiências interativas que desenvolvemos na Equipiada.'}</p>
        </motion.div>
        <div key={lab ? 'lab' : 'work'} className="gallery folio-grid" data-works={lab ? undefined : projetos.length}>
          <ProjectScout/>
          {lab
            ? experiments.map((project, i) => <Piece key={project.id} project={project} open={open} {...entry(project.id, i)}/>)
            : projetos.map((work, i) => <Work key={work.id} work={work} {...entry(work.id, i)}/>)}
        </div>
      </div>
    </section>
  )
}

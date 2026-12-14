import { type PointerEvent, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { motion, useReducedMotion, useSpring } from 'framer-motion'
import { ArrowDownRight, ArrowUpRight, Plus } from 'lucide-react'
import { Burst } from './Brand'
import { ProjectArt } from './art/ProjectArt'
import { projects, team, type Activity, type Experiment } from './content'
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

function linkedProject() {
  return projects.find(({ id }) => window.location.hash === '#projeto-' + id)?.id
}

const tilt = { stiffness: 175, damping: 22 }
const ease = [.18, .7, .24, 1] as const

interface PieceProps extends PortfolioProps {
  project: typeof projects[number]
  index: number
  expanded: boolean
  toggle: () => void
}

function Piece({ project: { id, title, category }, index, expanded, toggle, open, onMember }: PieceProps) {
  const reduce = useReducedMotion()
  const rotateX = useSpring(0, tilt)
  const rotateY = useSpring(0, tilt)
  const panel = useRef<HTMLDivElement>(null)
  const titleRef = useRef<HTMLSpanElement>(null)
  const note = notes[id]

  function point(event: PointerEvent<HTMLSpanElement>) {
    if (reduce || event.pointerType !== 'mouse') return
    const rect = event.currentTarget.getBoundingClientRect()
    rotateX.set((.5 - (event.clientY - rect.top) / rect.height) * 12)
    rotateY.set(((event.clientX - rect.left) / rect.width - .5) * 14)
  }
  function reset() { rotateX.set(0); rotateY.set(0) }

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
        initial={{ opacity: 0, y: 22 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: .08 }}
        transition={{ duration: .5, delay: .07 * index, ease }}
      >
        <button className={'project ' + id} onClick={() => open(id)} aria-label={`Experimentar ${title}, ${category}`} aria-haspopup="dialog">
          <motion.span className="poster" onPointerMove={point} onPointerLeave={reset} onPointerCancel={reset}
            style={{ rotateX, rotateY, transformPerspective: 920 }}>
            <ProjectArt id={id}/>
            <span className="folio-invite" aria-hidden="true">Experimentar</span>
          </motion.span>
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
                <button key={i} onClick={() => onMember(i)} aria-label={`Ver perfil de ${member.name}, ${member.role}`}>
                  <span><small>{member.role}</small>{member.name}</span>
                  <ArrowDownRight size={18}/>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </>
  )
}

export default function Portfolio({ open, onMember }: PortfolioProps) {
  const [selected, setSelected] = useState(linkedProject)
  function toggle(id: Experiment) {
    if (linkedProject()) history.replaceState(history.state, '', '#projetos')
    setSelected(selected === id ? undefined : id)
  }

  useEffect(() => {
    function readLink() {
      const id = linkedProject()
      if (id) setSelected(id)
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
            <div className="kicker"><Burst/>Laboratório</div>
            <h2 id="projects-title">Nossos projetos<em>.</em></h2>
          </div>
          <p>Experimente os três protótipos no navegador e conheça as decisões de design, arte e som por trás de cada um.</p>
        </motion.div>
        <div className="gallery folio-grid">
          {projects.map((project, index) =>
            <Piece key={project.id} project={project} index={index} expanded={project.id === selected}
              toggle={() => toggle(project.id)} open={open} onMember={onMember}/>
          )}
        </div>
      </div>
    </section>
  )
}

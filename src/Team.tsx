import { AnimatePresence, motion, useInView, useReducedMotion, useSpring } from 'framer-motion'
import {
    ArrowLeft, ArrowRight, ArrowUpRight, AudioLines, Box, Braces, Camera,
    Clock3,
    Dices,
    Gamepad2, Github, Instagram, Linkedin, PanelsTopLeft, PenTool, Server, ShieldCheck, UserRound,
} from 'lucide-react'
import { useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { Heart } from './Brand'
import { unlock, useUnlocked } from './achievements'
import { Photographer } from './art/Companion'
import Portrait from './art/Portrait'
import { team, teamGroups, type TeamGroup } from './content'
import { projetos } from './projects'
import { anchors, memberPosition, rosters } from './roster'
import './team.css'

const icons = [Gamepad2, Braces, PenTool, AudioLines, ShieldCheck, PanelsTopLeft, Server, Box, Dices, Camera]
const networks = [
  { key: 'github', label: 'GitHub', Icon: Github },
  { key: 'linkedin', label: 'LinkedIn', Icon: Linkedin },
  { key: 'instagram', label: 'Instagram', Icon: Instagram },
] as const
const spring = { stiffness: 175, damping: 20 }
const profileIndex = () => anchors.indexOf(location.hash.slice(1))

export function goToMember(index: number) {
  if (profileIndex() === index) document.getElementById('equipe')?.scrollIntoView()
  else location.hash = anchors[index]
}

function MemberSocials({ member }: { member: typeof team[number] }) {
  const visible = networks.filter(({ key }) => member.socials[key].trim())
  if (!visible.length) return null

  return (
    <nav className="profile-socials" aria-label={`Redes de ${member.name}`}>
      {visible.map(({ key, label, Icon }) => {
        const url = member.socials[key].trim()
        const pending = url === '#'
        const Indicator = pending ? Clock3 : ArrowUpRight
        return (
          <a key={key} href={pending ? undefined : url}
            role={pending ? 'link' : undefined} aria-disabled={pending || undefined}
            title={pending ? 'Link em breve' : undefined}
            aria-label={`${label} de ${member.name} (${pending ? 'em breve' : 'abre em outra aba'})`}
            target={pending ? undefined : '_blank'} rel={pending ? undefined : 'noopener noreferrer'}>
            <Icon size={18} aria-hidden="true"/>{label}<Indicator size={pending ? 13 : 16} aria-hidden="true"/>
          </a>
        )
      })}
    </nav>
  )
}

function Picture({ index }: { index: number }) {
  const { photo } = team[index]
  const [failed, setFailed] = useState(false)
  return photo && !failed
    ? <img src={photo} alt="" loading="lazy" draggable={false} onError={() => setFailed(true)}/>
    : <Portrait index={index}/>
}

function GroupPhoto() {
  return (
    <div className="group-photo">
      {team.map((_, index) => (
        <span key={index} style={{ animationDelay: index * .06 + 's' }}><Picture index={index}/></span>
      ))}
      <b>EQUIPIADA</b>
    </div>
  )
}

function Print({ index, group, step, onMemory }: {
  index: number; group: boolean; step: (delta: number) => void; onMemory: () => void
}) {
  const reduce = useReducedMotion()
  const rotX = useSpring(0, spring)
  const rotY = useSpring(0, spring)
  const Icon = icons[index % icons.length]
  const tag = useId()

  function move(e: PointerEvent) {
    if (reduce || e.pointerType !== 'mouse' || e.buttons) return
    const rect = e.currentTarget.getBoundingClientRect()
    rotX.set((.5 - (e.clientY - rect.top) / rect.height) * 17)
    rotY.set(((e.clientX - rect.left) / rect.width - .5) * 21)
  }
  function reset() { rotX.set(0); rotY.set(0) }
  return (
    <div className="prints" role="group" aria-label={group
      ? 'Pôster da Equipiada com ' + team.map(person => person.name).join(', ')
      : 'Retrato de ' + team[index].name}
      onPointerMove={move} onPointerLeave={reset} onPointerCancel={reset}>
      <div className="print-shadow" style={{ rotate: index % 2 ? '-5deg' : '5deg' }}/>
      <AnimatePresence initial={false}>
        <motion.div key={group ? 'group' : index} className="print-motion"
          initial={{ opacity: 0, rotate: 6, x: 42 }}
          animate={{ opacity: 1, rotate: index % 2 ? 4 : -4, x: 0 }}
          exit={{ opacity: 0, rotate: -10, x: -48 }}
          transition={{ duration: reduce ? 0 : .32, ease: [.15, .68, .3, 1] }}
          style={{ rotateX: rotX, rotateY: rotY }}
        >
          <motion.div className="photo-print" drag="x" dragConstraints={{ left: 0, right: 0 }} dragElastic={.42}
            onDragStart={reset}
            onDragEnd={(_, info) => {
              if (Math.abs(info.offset.x) > 45) step(info.offset.x < 0 ? 1 : -1)
            }}>
            <div className="print-image">{group ? <GroupPhoto/> : <Picture index={index}/>}</div>
            <div className="print-footer">
              <span>{group ? 'Foto de turma' : team[index].name}</span>
              <button type="button" className="photo-barcode" aria-label="Examinar código de barras da foto"
                aria-haspopup="dialog" onPointerDown={e => e.stopPropagation()} onClick={onMemory}>
                <svg viewBox="0 0 94 24" aria-hidden="true">
                  {Array.from({length: 30}, (_, i) => <rect key={i} x={3*i} y="0" height="24" width={1+(i % 3 === 0 || i % 7 === 1 ? 1 : 0)}/>)}
                </svg>
              </button>
            </div>
            {!group && <span className="print-stamp">
              <svg viewBox="0 0 120 120">
                <circle cx="60" cy="60" r="57" stroke="#101010" fill="#9747FF" strokeWidth="4"/>
                <path id={tag+index} fill="none" d="M60 60m-40 0a40 40 0 1 1 80 0a40 40 0 1 1 -80 0"/>
                <text fill="#101010" fontFamily="Montserrat" fontSize="12" fontWeight="820">
                  <textPath href={'#'+tag+index} textLength="250" lengthAdjust="spacing">
                    {teamGroups[team[index].group].name.toUpperCase()} ✷
                  </textPath>
                </text>
                <circle cx="60" cy="60" r="33" fill="#101010"/>
                <Icon x={41} y={41} width={38} height={38} color="#f8f7f2"/>
              </svg>
            </span>}
          </motion.div>
        </motion.div>
      </AnimatePresence>
      <Photographer index={index}/>
    </div>
  )
}

function PeopleNav({ active, change }: { active: number; change: (index: number) => void }) {
  const { group, position, step } = memberPosition(active)
  const { members } = group
  const tabs = useRef<HTMLDivElement>(null)
  const last = useRef<Partial<Record<TeamGroup, number>>>({})
  const progress = position / Math.max(1, members.length - 1)
  const transition = { duration: useReducedMotion() ? 0 : .34, ease: [.2, .75, .25, 1] as const }
  useEffect(() => {
    last.current[group.id] = active
  }, [active, group])

  function keys(e: KeyboardEvent<HTMLDivElement>) {
    const target: Record<string, number> = {
      ArrowLeft: step(-1), ArrowRight: step(1), Home: members[0], End: members[members.length - 1],
    }
    if (e.altKey || e.ctrlKey || e.metaKey || !Object.hasOwn(target, e.key)) return
    e.preventDefault()
    const next = target[e.key]
    change(next)
    tabs.current?.querySelector<HTMLButtonElement>('#person-tab-' + next)?.focus({ preventScroll: true })
  }

  return (
    <div className="people-top">
      <div className="people-groups" role="group" aria-label="Grupos da Equipiada">
        {rosters.map(row => (
          <button type="button" key={row.id} aria-pressed={group.id === row.id} aria-controls="profile"
            onClick={() => change(last.current[row.id] ?? row.members[0])}>
            <span>{row.name}</span>
            <small>{row.members.length} {row.description}</small>
            {group.id === row.id && <motion.i layoutId="active-roster" transition={transition}/>}
          </button>
        ))}
      </div>
      <div className="people-controls">
        <button type="button" className="circle" aria-label="Integrante anterior" onClick={() => change(step(-1))}><ArrowLeft size={20}/></button>
        <div role="tablist" className="people-track" aria-label={'Perfis da ' + group.name} ref={tabs} onKeyDown={keys}>
          <div className="people-line" key={group.id} style={{ insetInline: 50 / members.length + '%' }} aria-hidden="true">
            <motion.div initial={false} animate={{ scaleX: progress }} transition={transition}/>
            <motion.span initial={false} animate={{ left: progress * 100 + '%' }} transition={transition}><Heart/></motion.span>
          </div>
          {members.map((i, n) => (
            <button type="button" key={i} role="tab" id={'person-tab-'+i} aria-selected={i === active}
              tabIndex={i === active ? 0 : -1} aria-controls="profile" onClick={() => change(i)}
              aria-label={team[i].name + ', ' + team[i].role} className={n < position ? 'played' : undefined}>
              <span aria-hidden="true">{team[i].name}</span>
            </button>
          ))}
        </div>
        <button type="button" className="circle" aria-label="Próximo integrante" onClick={() => change(step(1))}><ArrowRight size={20}/></button>
      </div>
    </div>
  )
}

export default function Team({ onMemory }: { onMemory: () => void }) {
  const [active, select] = useState(() => Math.max(0, profileIndex()))
  const frame = useRef<HTMLDivElement>(null)
  const inView = useInView(frame, { amount: .2, margin: '-70px 0px 0px 0px' })
  const seen = useRef(new Set<number>())
  const collected = useUnlocked('squad')
  const [photo, setPhoto] = useState<'portrait' | 'developing' | 'group'>('portrait')
  const member = team[active]
  const { step } = memberPosition(active)
  const credits = projetos.filter(item => item.equipe?.includes(active))

  // Count the initial portrait only when it actually comes into view.
  useEffect(() => {
    if (!inView || collected) return
    seen.current.add(active)
    if (seen.current.size === team.length && unlock('squad')) setPhoto('developing')
  }, [active, inView, collected])

  // Leave the last portrait visible before the collective print appears.
  useEffect(() => {
    if (photo !== 'developing') return
    const timer = window.setTimeout(() => setPhoto('group'), 1400)
    return () => window.clearTimeout(timer)
  }, [photo])

  function showMember(index: number) {
    select(index)
    setPhoto('portrait')
  }

  useEffect(() => {
    const sync = () => {
      const i = profileIndex()
      if (i >= 0) showMember(i)
    }
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  }, [])

  function change(index: number) {
    showMember(index)
    history.replaceState(history.state, '', '#' + anchors[index])
  }

  return (
    <section className="section people" id="equipe" aria-label="A equipe">
      {anchors.map(id => <span key={id} id={id} className="profile-anchor" aria-hidden="true"/>)}
      <div className="shell">
        <PeopleNav active={active} change={change}/>
        <div id="profile" className="profile" role="tabpanel" aria-labelledby={'person-tab-'+active} tabIndex={0}>
          <div className="profile-photo" ref={frame}>
            <Print index={active} group={photo === 'group'} step={n => change(step(n))} onMemory={onMemory}/>
            {collected && (
              <button type="button" className="group-toggle" onClick={() => setPhoto(photo === 'group' ? 'portrait' : 'group')}>
                {photo === 'group'
                  ? <><UserRound size={17} aria-hidden="true"/>Voltar ao retrato</>
                  : <><Camera size={17} aria-hidden="true"/>Foto da turma</>}
              </button>
            )}
          </div>
          <div aria-live="polite" aria-atomic="true">
            <motion.div key={active} className="profile-copy"
              initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: .4 }} viewport={{ once: true }}
            >
              <div className="discipline">{member.role}</div>
              <h2 className={member.name.length > 14 ? 'long-name' : undefined}>{member.name}<em>.</em></h2>
              <MemberSocials member={member}/>
              <p>{member.bio}</p>
              <ul>{member.skills.map(skill => <li key={skill}>{skill}</li>)}</ul>
              {credits.length ? <div className="contribution profile-projects">
                <span>Participação em projetos</span>
                {credits.map(item => <a key={item.id} href={'#projeto-'+item.id}>{item.titulo} <ArrowUpRight size={20}/></a>)}
              </div> : member.group === 'interactive' && member.contribution && <div className="contribution">
                <strong>Como trabalho</strong>
                <p>{member.contribution}</p>
              </div>}
              {member.link && <a className="external" href={member.link} target="_blank" rel="noreferrer">Portfólio pessoal <ArrowUpRight size={16}/></a>}
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  )
}

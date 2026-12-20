import { AnimatePresence, motion, useInView, useReducedMotion, useSpring } from 'framer-motion'
import {
    ArrowLeft, ArrowRight, ArrowUpRight, AudioLines, Box, Braces, Camera,
    Clock3,
    Dices,
    Gamepad2, Github, Instagram, Linkedin, PanelsTopLeft, PenTool, Server, ShieldCheck, UserRound,
} from 'lucide-react'
import { useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { useTranslation } from 'react-i18next'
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
  const { t } = useTranslation()
  const visible = networks.filter(({ key }) => member.socials[key].trim())
  if (!visible.length) return null

  return (
    <nav className="profile-socials" aria-label={t('team.socialsAria', { name: member.name })}>
      {visible.map(({ key, label, Icon }) => {
        const url = member.socials[key].trim()
        const pending = url === '#'
        const Indicator = pending ? Clock3 : ArrowUpRight
        return (
          <a key={key} href={pending ? undefined : url}
            role={pending ? 'link' : undefined} aria-disabled={pending || undefined}
            title={pending ? t('team.pendingTitle') : undefined}
            aria-label={t('team.socialLinkAria', {
              network: label,
              name: member.name,
              status: pending ? t('team.statusPending') : t('team.statusNewTab'),
            })}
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
  const { t } = useTranslation()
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
      ? t('team.posterAria', { names: team.map(person => person.name).join(', ') })
      : t('team.portraitAria', { name: team[index].name })}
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
              <span>{group ? t('team.classPhoto') : team[index].name}</span>
              <button type="button" className="photo-barcode" aria-label={t('team.barcodeAria')}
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
                    {t(`team.groups.${team[index].group}.name`, { defaultValue: teamGroups[team[index].group].name }).toUpperCase()} ✷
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
  const { t } = useTranslation()
  const { group, position, step } = memberPosition(active)
  const { members } = group
  const tabs = useRef<HTMLDivElement>(null)
  const last = useRef<Partial<Record<TeamGroup, number>>>({})
  const progress = position / Math.max(1, members.length - 1)
  const transition = { duration: useReducedMotion() ? 0 : .34, ease: [.2, .75, .25, 1] as const }
  const groupName = t(`team.groups.${group.id}.name`, { defaultValue: group.name })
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
      <div className="people-groups" role="group" aria-label={t('team.groupsAria')}>
        {rosters.map(row => (
          <button type="button" key={row.id} aria-pressed={group.id === row.id} aria-controls="profile"
            onClick={() => change(last.current[row.id] ?? row.members[0])}>
            <span>{t(`team.groups.${row.id}.name`, { defaultValue: row.name })}</span>
            <small>{row.members.length} {t(`team.groups.${row.id}.description`, { defaultValue: row.description })}</small>
            {group.id === row.id && <motion.i layoutId="active-roster" transition={transition}/>}
          </button>
        ))}
      </div>
      <div className="people-controls">
        <button type="button" className="circle" aria-label={t('team.prevMemberAria')} onClick={() => change(step(-1))}><ArrowLeft size={20}/></button>
        <div role="tablist" className="people-track" aria-label={t('team.trackAria', { group: groupName })} ref={tabs} onKeyDown={keys}>
          <div className="people-line" key={group.id} style={{ insetInline: 50 / members.length + '%' }} aria-hidden="true">
            <motion.div initial={false} animate={{ scaleX: progress }} transition={transition}/>
            <motion.span initial={false} animate={{ left: progress * 100 + '%' }} transition={transition}><Heart/></motion.span>
          </div>
          {members.map((i, n) => {
            const role = t(`team.members.${i}.role`, { defaultValue: team[i].role })
            return (
              <button type="button" key={i} role="tab" id={'person-tab-'+i} aria-selected={i === active}
                tabIndex={i === active ? 0 : -1} aria-controls="profile" onClick={() => change(i)}
                aria-label={team[i].name + ', ' + role} className={n < position ? 'played' : undefined}>
                <span aria-hidden="true">{team[i].name}</span>
              </button>
            )
          })}
        </div>
        <button type="button" className="circle" aria-label={t('team.nextMemberAria')} onClick={() => change(step(1))}><ArrowRight size={20}/></button>
      </div>
    </div>
  )
}

export default function Team({ onMemory }: { onMemory: () => void }) {
  const { t } = useTranslation()
  const [active, select] = useState(() => Math.max(0, profileIndex()))
  const frame = useRef<HTMLDivElement>(null)
  const inView = useInView(frame, { amount: .2, margin: '-70px 0px 0px 0px' })
  const seen = useRef(new Set<number>())
  const collected = useUnlocked('squad')
  const [photo, setPhoto] = useState<'portrait' | 'developing' | 'group'>('portrait')
  const member = team[active]
  const memberRole = t(`team.members.${active}.role`, { defaultValue: member.role })
  const memberBio = t(`team.members.${active}.bio`, { defaultValue: member.bio })
  const memberSkills = member.skills.map((skill, i) => t(`team.members.${active}.skills.${i}`, { defaultValue: skill }))
  const memberContribution = member.contribution
    ? t(`team.members.${active}.contribution`, { defaultValue: member.contribution })
    : undefined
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
    <section className="section people" id="equipe" aria-label={t('team.sectionAria')}>
      {anchors.map(id => <span key={id} id={id} className="profile-anchor" aria-hidden="true"/>)}
      <div className="shell">
        <PeopleNav active={active} change={change}/>
        <div id="profile" className="profile" role="tabpanel" aria-labelledby={'person-tab-'+active} tabIndex={0}>
          <div className="profile-photo" ref={frame}>
            <Print index={active} group={photo === 'group'} step={n => change(step(n))} onMemory={onMemory}/>
            {collected && (
              <button type="button" className="group-toggle" onClick={() => setPhoto(photo === 'group' ? 'portrait' : 'group')}>
                {photo === 'group'
                  ? <><UserRound size={17} aria-hidden="true"/>{t('team.backToPortrait')}</>
                  : <><Camera size={17} aria-hidden="true"/>{t('team.groupPhoto')}</>}
              </button>
            )}
          </div>
          <div aria-live="polite" aria-atomic="true">
            <motion.div key={active} className="profile-copy"
              initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: .4 }} viewport={{ once: true }}
            >
              <div className="discipline">{memberRole}</div>
              <h2 className={member.name.length > 14 ? 'long-name' : undefined}>{member.name}<em>.</em></h2>
              <MemberSocials member={member}/>
              <p>{memberBio}</p>
              <ul>{memberSkills.map((skill, i) => <li key={i}>{skill}</li>)}</ul>
              {credits.length ? <div className="contribution profile-projects">
                <span>{t('team.featuredInProjects')}</span>
                {credits.map(item => <a key={item.id} href={'#projeto-'+item.id}>{t(`projects.items.${item.id}.titulo`, { defaultValue: item.titulo })} <ArrowUpRight size={20}/></a>)}
              </div> : member.group === 'interactive' && memberContribution && <div className="contribution">
                <strong>{t('team.howIWork')}</strong>
                <p>{memberContribution}</p>
              </div>}
              {member.link && <a className="external" href={member.link} target="_blank" rel="noreferrer">{t('team.personalPortfolio')} <ArrowUpRight size={16}/></a>}
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  )
}

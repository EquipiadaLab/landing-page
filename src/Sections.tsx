import { type ReactNode, useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import {
  ArrowUp, ArrowUpRight, ChevronDown, Copy, Plus, ArrowDownRight, Mail,
  Github, Instagram, Linkedin, Youtube, Clock3, PanelsTopLeft, Globe,
} from 'lucide-react'
import { Achievements } from './achievements'
import { Postage } from './art/Companion'
import Cameo from './art/Cameo'
import { chapters, email, contactIdeas, redesEVitrines } from './content'
import { Brand, Burst } from './Brand'
import HandheldView from './art/HandheldView'
import ModelStage from './art/ModelStage'
import { en } from './i18n/locales/en'
import { pt } from './i18n/locales/pt'
import './sections.css'

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 36 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: .1 },
  transition: { duration: .59, delay, ease: [.18, .7, .24, 1] as const },
})

function Label({ children }: { children: ReactNode }) {
  return <div className="kicker"><Burst/>{children}</div>
}

export function Studio({ onCircuit }: { onCircuit: () => void }) {
  const { t } = useTranslation()
  const [phase, setPhase] = useState(0)
  const [expanded, setExpanded] = useState(true)
  function reveal(index: number) {
    setExpanded(index !== phase || !expanded)
    setPhase(index)
  }
  return (
    <section className="studio section" id="estudio" aria-labelledby="journey-title">
      <div className="shell studio-grid">
        <motion.div className="studio-copy" {...fadeUp()}>
          <Label>{t('studio.kicker')}</Label>
          <h2 id="journey-title">{t('studio.heading')}<em>.</em></h2>
          <div className="chapters">
            {chapters.map(({ title, text }, i) => (
              <div key={i} className="chapter">
                <h3>
                  <button aria-expanded={expanded && i === phase} aria-controls={'chapter-' + i} onClick={() => reveal(i)}>
                    <span>0{i + 1}</span>{t(`studio.chapters.${i}.title`, { defaultValue: title })}<Plus aria-hidden="true" size={22}/>
                  </button>
                </h3>
                <motion.div id={'chapter-' + i} aria-hidden={!expanded || phase !== i} initial={false}
                  animate={{ height: expanded && phase === i ? 'auto' : 0, opacity: expanded && phase === i ? 1 : 0 }}
                  transition={{ duration: .36, ease: [.22, .8, .3, 1] }}>
                  <p>{t(`studio.chapters.${i}.text`, { defaultValue: text })}</p>
                </motion.div>
              </div>
            ))}
          </div>
          <a className="story-link" href="#projetos">{t('studio.cta')} <ArrowDownRight size={19}/></a>
        </motion.div>
        <div className="studio-stage">
          <HandheldView phase={phase} next={() => reveal((phase + 1) % chapters.length)}/>
          <Cameo act="player" index={phase}/>
          <button type="button" className="studio-bolt" aria-label={t('studio.boltAria')} aria-haspopup="dialog" onClick={onCircuit}>
            <svg viewBox="0 0 90 80" aria-hidden="true">
              <path fill="currentColor" d="M46 2H79L51 31H76L14 78L34 45H9Z"/>
            </svg>
          </button>
        </div>
      </div>
    </section>
  )
}

function ContactGuide({ prepare, custom }: { prepare: (index: number) => void; custom: boolean }) {
  const { t } = useTranslation()
  const [active, select] = useState(0)
  const [expanded, expand] = useState(true)
  const open = expanded ? active : -1
  return (
    <section className="section guide" id="guia" data-scene-step={open} aria-labelledby="guide-title">
      <div className="shell guide-layout">
        <div className="guide-title">
          <Label>{t('contact.guideKicker')}</Label>
          <h2 id="guide-title">{t('contact.guideHeading')}<em>?</em></h2>
        </div>
        <ModelStage scene="letter" index={active} label={t('contact.modelLabel')}/>
        <div className="guide-steps">
          {contactIdeas.map(({ title, text }, i) => (
            <div key={i} className="chapter">
              <h3>
                <button aria-expanded={i === open} aria-controls={'guide-' + i}
                  onClick={() => { expand(open !== i); select(i) }}>
                  <span>0{i + 1}</span>{t(`contact.ideas.${i}.title`, { defaultValue: title })}<ChevronDown size={20} aria-hidden="true"/>
                </button>
              </h3>
              <motion.div id={'guide-' + i} inert={i !== open} aria-hidden={i !== open} initial={false}
                animate={{ height: i === open ? 'auto' : 0, opacity: i === open ? 1 : 0 }}
                transition={{ duration: .32, ease: [.22, .8, .3, 1] }}>
                <p>{t(`contact.ideas.${i}.text`, { defaultValue: text })}</p>
                <a href="#draft" className="story-link" onClick={() => prepare(i)}>
                  {custom ? t('contact.backToDraft') : t('contact.useTemplate')} <ArrowDownRight size={18}/>
                </a>
              </motion.div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

type Draft = { subject: number; body: string }

function findTemplateIndex(body: string) {
  return contactIdeas.findIndex((idea, i) =>
    body === idea.draft || body === pt.contact.ideas[i]?.draft || body === en.contact.ideas[i]?.draft,
  )
}

function Letter({ draft, change, onPostage }: { draft: Draft; change: (value: Draft) => void; onPostage: () => void }) {
  const { t } = useTranslation()
  const { subject, body } = draft
  const [writing, setWriting] = useState(false)
  const fallback = contactIdeas[subject]
  const title = t(`contact.ideas.${subject}.subject`, { defaultValue: fallback.subject })
  const prompt = t(`contact.ideas.${subject}.prompt`, { defaultValue: fallback.prompt })
  const href = 'mailto:' + email + '?subject=' + encodeURIComponent(title) + '&body=' + encodeURIComponent(body)
  return (
    <motion.div className="letter" initial={{ rotate: 4, y: 15 }} whileInView={{ rotate: 0, y: 0 }} viewport={{ once: true }} transition={{ duration: .58 }}>
      <Postage writing={writing} subject={subject} onClick={onPostage}/>
      <fieldset>
        <legend>{t('contact.subjectLegend')}</legend>
        {contactIdeas.map(({ label }, i) => (
          <label key={i}>
            <input type="radio" name="assunto" checked={i === subject} onChange={() => change({ subject: i, body })}/>
            <span>{t(`contact.ideas.${i}.label`, { defaultValue: label })}</span>
          </label>
        ))}
      </fieldset>
      <label htmlFor="draft">{t('contact.messageLabel')}</label>
      <textarea id="draft" rows={3} value={body} maxLength={500} placeholder={prompt} onChange={e => change({ subject, body: e.target.value })}
        onFocus={() => setWriting(true)} onBlur={() => setWriting(false)}/>
      <div className="letter-actions">
        <a className="pill" href={href}><Mail size={18}/>{t('contact.openInEmail')}</a>
        <small>{t('contact.emailDisclaimer')}</small>
      </div>
    </motion.div>
  )
}

const channelIcons: Record<string, ReactNode> = {
  GitHub: <Github/>, Instagram: <Instagram/>, LinkedIn: <Linkedin/>, YouTube: <Youtube/>, Portfólio: <PanelsTopLeft/>,
  'itch.io': (
    <svg width="25" height="25" viewBox="0 0 24 24" fill="currentColor">
      <path d="M1 7 4 3H20L23 7Q23 11 18.6 9Q16.4 11 14.2 9Q12 11 9.8 9Q7.6 11 5.4 9Q1 11 1 7"/>
      <path fillRule="evenodd" d="M2.5 10.8Q4 11.5 5.4 10.5Q7.6 12 9.8 10.5Q12 12 14.2 10.5Q16.4 12 18.6 10.5Q20 11.5 21.5 10.8V19Q21.5 21 19.5 21H4.5Q2.5 21 2.5 19ZM7.3 14.1Q8.3 12.3 10.2 13.5H13.8Q15.7 12.3 16.7 14.1L18 18Q18 20 15 17.2H9Q6 20 6 18Z"/>
    </svg>
  ),
  Steam: (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor">
      <circle cx="16.2" cy="7.7" r="3"/>
      <path fillRule="evenodd" d="M1.1 11.2A11 11 0 1 1 1.5 15L5 16.5A3.6 3.6 0 0 0 12.1 16L16.5 12.5A4.8 4.8 0 1 0 11.4 7.4L8 12.3Q6.8 12.5 6 13.4ZM16.2 4a3.7 3.7 0 1 0 .01 0"/>
      <path d="M6.7 14A2.6 2.6 0 1 1 6 17L8 18A2 2 0 0 0 9.5 14.8Z"/>
    </svg>
  ),
}

function Channels() {
  const { t } = useTranslation()
  return (
    <nav id="redes" className="shell channels" aria-labelledby="channels-title">
      <h2 id="channels-title">{t('contact.channelsHeading')}<em>.</em></h2>
      <div className="channel-list">
        {redesEVitrines.filter(channel => channel.url).map(({ nome, descricao, url }, index) => {
          const pending = url === '#'
          const internal = url.startsWith('#')
          const Indicator = pending ? Clock3 : internal ? ArrowUp : ArrowUpRight
          const displayName = t(`contact.channels.${nome}.name`, { defaultValue: nome })
          const displayDesc = t(`contact.channels.${nome}.description`, { defaultValue: descricao })
          return (
            <motion.a key={nome} href={pending ? undefined : url} {...fadeUp(index * .05)}
              aria-disabled={pending || undefined} role={pending ? 'link' : undefined}
              title={pending ? t('contact.pendingTitle') : undefined}
              target={internal ? undefined : '_blank'} rel={internal ? undefined : 'noreferrer'}>
              <span className="channel-icon" aria-hidden="true">{channelIcons[nome] ?? <Globe/>}</span>
              <span>{displayName}<small>{displayDesc}</small></span>
              <Indicator size={pending ? 18 : 22} aria-hidden="true"/>
            </motion.a>
          )
        })}
      </div>
    </nav>
  )
}

export function Footer({ playing, notify, onPostage }: { playing: boolean; notify: (msg: string) => void; onPostage: () => void }) {
  const { t, i18n } = useTranslation()
  const [draft, change] = useState<Draft>({ subject: 0, body: '' })
  const templateIndex = findTemplateIndex(draft.body)
  const custom = !!draft.body.trim() && templateIndex === -1

  useEffect(() => {
    if (templateIndex === -1) return
    const localized = t(`contact.ideas.${templateIndex}.draft`, { defaultValue: contactIdeas[templateIndex].draft })
    if (localized !== draft.body) change(current => ({ ...current, body: localized }))
  }, [i18n.resolvedLanguage, templateIndex, draft.body, t])

  function prepare(index: number) {
    if (!custom) {
      change({ subject: index, body: t(`contact.ideas.${index}.draft`, { defaultValue: contactIdeas[index].draft }) })
    }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(email)
      notify(t('contact.copiedToast'))
    } catch {
      const range = document.createRange()
      range.selectNodeContents(document.getElementById('address')!)
      const selection = window.getSelection()
      selection?.removeAllRanges()
      selection?.addRange(range)
      notify(t('contact.copyFallbackToast'))
    }
  }

  return (
    <footer aria-labelledby="contact-title">
      <ContactGuide prepare={prepare} custom={custom}/>
      <div className="contact" id="contato" data-scene-step={draft.subject}>
        <div className="shell contact-content">
          <motion.div {...fadeUp()}>
            <Label>{t('contact.kicker')}</Label>
            <h2 id="contact-title">{t('contact.headingLine1')}<br/>{t('contact.headingLine2')}</h2>
            <div className="address">
              <a href={'mailto:' + email}><span id="address">{email}</span><ArrowUpRight/></a>
              <button onClick={copy} aria-label={t('contact.copyEmailAria')} title={t('contact.copyEmailAria')} className="circle"><Copy size={19}/></button>
            </div>
            <a className="guide-link" href="#guia">{t('contact.helpWriting')} <ArrowUp size={14}/></a>
          </motion.div>
          <Letter draft={draft} change={change} onPostage={onPostage}/>
        </div>
      </div>
      <Channels/>
      <div className="shell footer-bar">
        <Brand/>
        <small>© {new Date().getFullYear()} Equipiada Interactive</small>
        <Achievements playing={playing}/>
        <a href="#inicio" className="circle" aria-label={t('contact.backToTopAria')}><ArrowUp size={20}/></a>
      </div>
    </footer>
  )
}

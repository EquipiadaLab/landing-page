import { type ReactNode, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUp, ArrowUpRight, Check, ChevronDown, Copy, Lock, Plus, Trophy, ArrowDownRight, Mail } from 'lucide-react'
import { Postage } from './art/Companion'
import { chapters, email, contactIdeas } from './content'
import { Brand, Burst } from './Brand'
import HandheldView from './art/HandheldView'
import ModelStage from './art/ModelStage'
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

export function Studio() {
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
          <Label>O estúdio</Label>
          <h2 id="journey-title">O que criamos<em>.</em></h2>
          <div className="chapters">
            {chapters.map(({ title, text }, i) => (
              <div key={i} className="chapter">
                <h3>
                  <button aria-expanded={expanded && i === phase} aria-controls={'chapter-' + i} onClick={() => reveal(i)}>
                    <span>0{i + 1}</span>{title}<Plus aria-hidden="true" size={22}/>
                  </button>
                </h3>
                <motion.div id={'chapter-' + i} aria-hidden={!expanded || phase !== i} initial={false}
                  animate={{ height: expanded && phase === i ? 'auto' : 0, opacity: expanded && phase === i ? 1 : 0 }}
                  transition={{ duration: .36, ease: [.22, .8, .3, 1] }}>
                  <p>{text}</p>
                </motion.div>
              </div>
            ))}
          </div>
          <a className="story-link" href="#projetos">Conhecer os projetos <ArrowDownRight size={19}/></a>
        </motion.div>
        <div className="studio-stage">
          <HandheldView phase={phase} next={() => reveal((phase + 1) % chapters.length)}/>
          <span className="landing-spot" aria-hidden="true"/>
        </div>
      </div>
    </section>
  )
}

const secretsInfo = [
  ['Fuga do prazo', 'Ignore o aviso ao lado do mascote.'],
  ['Sem coração', 'Perca as três vidas na primeira tela.'],
  ['Óculos escuros', 'Toque cinco vezes na marca do topo.'],
]

function Secrets({ secrets }: { secrets: number }) {
  const [visible, show] = useState(false)
  const count = secretsInfo.filter((_, i) => (1 << i) & secrets).length
  return (
    <div className="secrets" onKeyDown={e => { if (e.key === 'Escape') show(false) }} onBlur={e => {
      if (!e.currentTarget.contains(e.relatedTarget)) show(false)
    }}>
      <button onClick={() => show(!visible)} aria-expanded={visible}>
        <Trophy size={18}/> Segredos {count}/3 <ChevronDown size={17}/>
      </button>
      <AnimatePresence>
        {visible && <motion.div className="secret-list" initial={{ opacity: 0, y: 10 }} animate={{opacity: 1, y: 0}} exit={{opacity: 0, y: 10}}>
          <b>{count === 3 ? 'Coleção completa' : 'Pistas'}</b>
          {secretsInfo.map(([title, hint], i) => {
            const found = Boolean((1 << i) & secrets)
            return (
              <a key={title} href="#inicio" onClick={() => show(false)}>
                {found ? <Check size={19}/> : <Lock size={17}/>}
                <span>{found ? title : hint}</span>
              </a>
            )
          })}
        </motion.div>}
      </AnimatePresence>
    </div>
  )
}

function ContactGuide({ prepare, custom }: { prepare: (index: number) => void; custom: boolean }) {
  const [active, select] = useState(0)
  const [expanded, expand] = useState(true)
  const open = expanded ? active : -1
  return (
    <section className="section guide" id="guia" data-scene-step={open} aria-labelledby="guide-title">
      <div className="shell guide-layout">
        <div className="guide-title">
          <Label>Guia de contato</Label>
          <h2 id="guide-title">O que enviar<em>?</em></h2>
        </div>
        <ModelStage scene="letter" index={active} label="Carta com o mascote da Equipiada"/>
        <div className="guide-steps">
          {contactIdeas.map(({ title, text }, i) => (
            <div key={title} className="chapter">
              <h3>
                <button aria-expanded={i === open} aria-controls={'guide-' + i}
                  onClick={() => { expand(open !== i); select(i) }}>
                  <span>0{i + 1}</span>{title}<ChevronDown size={20} aria-hidden="true"/>
                </button>
              </h3>
              <motion.div id={'guide-' + i} inert={i !== open} aria-hidden={i !== open} initial={false}
                animate={{ height: i === open ? 'auto' : 0, opacity: i === open ? 1 : 0 }}
                transition={{ duration: .32, ease: [.22, .8, .3, 1] }}>
                <p>{text}</p>
                <a href="#draft" className="story-link" onClick={() => prepare(i)}>
                  {custom ? 'Voltar ao meu rascunho' : 'Usar roteiro na mensagem'} <ArrowDownRight size={18}/>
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

function Letter({ draft, change }: { draft: Draft; change: (value: Draft) => void }) {
  const { subject, body } = draft
  const [writing, setWriting] = useState(false)
  const { subject: title, prompt } = contactIdeas[subject]
  const href = 'mailto:' + email + '?subject=' + encodeURIComponent(title) + '&body=' + encodeURIComponent(body)
  return (
    <motion.div className="letter" initial={{ rotate: 4, y: 15 }} whileInView={{ rotate: 0, y: 0 }} viewport={{ once: true }} transition={{ duration: .58 }}>
      <Postage writing={writing} subject={subject}/>
      <fieldset>
        <legend>Assunto</legend>
        {contactIdeas.map(({ label }, i) => (
          <label key={label}>
            <input type="radio" name="assunto" checked={i === subject} onChange={() => change({ subject: i, body })}/>
            <span>{label}</span>
          </label>
        ))}
      </fieldset>
      <label htmlFor="draft">Sua mensagem</label>
      <textarea id="draft" rows={3} value={body} maxLength={500} placeholder={prompt} onChange={e => change({ subject, body: e.target.value })}
        onFocus={() => setWriting(true)} onBlur={() => setWriting(false)}/>
      <div className="letter-actions">
        <a className="pill" href={href}><Mail size={18}/>Abrir no e-mail</a>
        <small>Você revisa e envia no seu aplicativo de e-mail.</small>
      </div>
    </motion.div>
  )
}

export function Footer({ secrets, notify }: { secrets: number; notify: (msg: string) => void }) {
  const [draft, change] = useState<Draft>({ subject: 0, body: '' })
  const custom = !!draft.body.trim() && !contactIdeas.some(idea => idea.draft === draft.body)

  function prepare(index: number) {
    if (!custom) change({ subject: index, body: contactIdeas[index].draft })
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(email)
      notify('E-mail copiado!')
    } catch {
      const range = document.createRange()
      range.selectNodeContents(document.getElementById('address')!)
      const selection = window.getSelection()
      selection?.removeAllRanges()
      selection?.addRange(range)
      notify('Endereço selecionado. Use a opção de copiar do navegador.')
    }
  }

  return (
    <footer aria-labelledby="contact-title">
      <ContactGuide prepare={prepare} custom={custom}/>
      <div className="contact" id="contato" data-scene-step={draft.subject}>
        <div className="shell contact-content">
          <motion.div {...fadeUp()}>
            <Label>Contato</Label>
            <h2 id="contact-title">Vamos<br/>conversar?</h2>
            <div className="address">
              <a href={'mailto:' + email}><span id="address">{email}</span><ArrowUpRight/></a>
              <button onClick={copy} aria-label="Copiar e-mail" title="Copiar e-mail" className="circle"><Copy size={19}/></button>
            </div>
            <a className="guide-link" href="#guia">Ajuda para escrever <ArrowUp size={14}/></a>
          </motion.div>
          <Letter draft={draft} change={change}/>
        </div>
      </div>
      <div className="shell footer-bar">
        <Brand/>
        <small>© {new Date().getFullYear()} Equipiada Interactive</small>
        <Secrets secrets={secrets}/>
        <a href="#inicio" className="circle" aria-label="Voltar ao topo"><ArrowUp size={20}/></a>
      </div>
    </footer>
  )
}

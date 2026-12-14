import { type ReactNode, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUp, ArrowUpRight, Check, ChevronDown, Copy, Lock, Plus, Trophy, ArrowDownRight, Mail } from 'lucide-react'
import mark from '../logos/sem-tipografia.svg'
import { chapters, email } from './content'
import { Brand, Burst } from './Brand'
import HandheldView from './art/HandheldView'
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
          <h2 id="journey-title">Nossa jornada<em>.</em></h2>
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
        <HandheldView phase={phase} next={() => reveal((phase + 1) % chapters.length)}/>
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

const subjects = [
  { label: 'Projeto', subject: 'Novo projeto', prompt: 'O que você quer criar e para quem? Já tem um prazo em mente?' },
  { label: 'Parceria', subject: 'Proposta de parceria', prompt: 'Apresente sua equipe e conte como imagina a colaboração.' },
  { label: 'Outro', subject: 'Contato pelo site', prompt: 'Sobre o que você gostaria de conversar?' },
]

function Letter() {
  const [subject, setSubject] = useState(0)
  const [body, setBody] = useState('')
  const { subject: title, prompt } = subjects[subject]
  const href = 'mailto:' + email + '?subject=' + encodeURIComponent(title) + '&body=' + encodeURIComponent(body)
  return (
    <motion.div className="letter" initial={{ rotate: 4, y: 15 }} whileInView={{ rotate: 0, y: 0 }} viewport={{ once: true }} transition={{ duration: .58 }}>
      <span className="stamp" aria-hidden="true">
        <img src={mark} alt="" width="39" height="39"/>
        <svg viewBox="0 0 100 50" fill="none" stroke="#101010" strokeWidth="2">
          <path d="M0 11Q21-1 42 11T88 12M0 19Q21 7 42 19T88 20M0 27Q21 15 42 27T88 28"/>
        </svg>
      </span>
      <fieldset>
        <legend>Assunto</legend>
        {subjects.map(({ label }, i) => (
          <label key={label}>
            <input type="radio" name="assunto" checked={i === subject} onChange={() => setSubject(i)}/>
            <span>{label}</span>
          </label>
        ))}
      </fieldset>
      <label htmlFor="draft">Sua mensagem</label>
      <textarea id="draft" rows={3} value={body} maxLength={500} placeholder={prompt} onChange={e => setBody(e.target.value)}/>
      <div className="letter-actions">
        <a className="pill" href={href}><Mail size={18}/>Abrir no e-mail</a>
        <small>Você revisa e envia no seu aplicativo de e-mail.</small>
      </div>
    </motion.div>
  )
}

export function Footer({ secrets, notify }: { secrets: number; notify: (msg: string) => void }) {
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
    <footer id="contato" aria-labelledby="contact-title">
      <div className="contact">
        <div className="shell contact-content">
          <motion.div {...fadeUp()}>
            <Label>Contato</Label>
            <h2 id="contact-title">Vamos<br/>conversar?</h2>
            <div className="address">
              <a href={'mailto:' + email}><span id="address">{email}</span><ArrowUpRight/></a>
              <button onClick={copy} aria-label="Copiar e-mail" title="Copiar e-mail" className="circle"><Copy size={19}/></button>
            </div>
          </motion.div>
          <Letter/>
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

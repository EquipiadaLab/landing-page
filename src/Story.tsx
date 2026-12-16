import { useRef, useState } from 'react'
import { ArrowDownRight, ArrowUpRight } from 'lucide-react'
import { motion, useMotionValueEvent, useReducedMotion, useScroll } from 'framer-motion'
import { Burst, Heart } from './Brand'
import ModelStage from './art/ModelStage'
import { historyChapters, processSteps } from './content'
import './story.css'

const reveal = {
  initial: { y: 22, opacity: 0 },
  whileInView: { y: 0, opacity: 1 },
  viewport: { once: true, amount: .12 },
  transition: { duration: .5, ease: [.2, .75, .22, 1] as const },
}

export function CreativeProcess() {
  const [active, choose] = useState(0)
  const step = processSteps[active]
  return (
    <section className="section process" id="processo" data-scene-step={active} aria-labelledby="process-title">
      <div className="shell story-spread">
        <motion.div className="spread-title" {...reveal}>
          <div className="kicker"><Burst/>Processo criativo</div>
          <h2 id="process-title">Da ideia à <em>tela.</em></h2>
        </motion.div>
        <ModelStage scene="process" index={active} label={step.model}/>
        <div className="process-copy">
          <div className="tracklist" role="group" aria-label="Etapas do processo criativo">
            {processSteps.map(({ name }, i) =>
              <button type="button" key={name} aria-pressed={i === active}
                onClick={() => choose(i)} aria-controls="process-notes">
                <span>0{i + 1}</span>{name}
                {active === i && <motion.i layoutId="track-needle" transition={{ type: 'spring', damping: 25, stiffness: 260 }}/>}
              </button>
            )}
          </div>
          <div id="process-notes" aria-live="polite" aria-atomic="true">
            <motion.div key={active} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: .32 }}>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
              <a className="story-link" href={'#' + step.link}>{step.action} <ArrowUpRight size={18}/></a>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  )
}

export function History() {
  const [chapter, choose] = useState(0)
  const timeline = useRef<HTMLOListElement>(null)
  const reduced = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: timeline, offset: ['start .54', 'end .44'] })
  const previous = useRef(0)
  useMotionValueEvent(scrollYProgress, 'change', progress => {
    const next = Math.min(2, Math.floor(progress * 3))
    if (!reduced && previous.current !== next) choose(next)
    previous.current = next
  })

  return (
    <section id="historia" className="section history" data-scene-step={chapter} aria-labelledby="history-title">
      <div className="shell story-spread">
        <motion.div className="spread-title" {...reveal}>
          <div className="kicker"><Burst/>Nossa história</div>
          <h2 id="history-title">Da escola<br/>ao <em>estúdio.</em></h2>
        </motion.div>
        <ModelStage scene="studio" index={chapter} label="Mesa de trabalho com o mascote na tela do computador"/>
        <div className="history-copy">
          <ol className="timeline" ref={timeline} aria-label="Capítulos da história da Equipiada">
            {historyChapters.map(({ title, text }, i) =>
              <li key={title}>
                <button type="button" aria-pressed={chapter === i} onClick={() => choose(i)}>
                  <Heart/>{title}
                </button>
                <p>{text}</p>
              </li>
            )}
          </ol>
          <div className="history-links">
            <a className="pill" href="./linha-do-tempo.html">Ver linha do tempo <ArrowUpRight size={19}/></a>
            <a className="story-link" href="#equipe">Conheça os quatro <ArrowDownRight size={19}/></a>
          </div>
        </div>
      </div>
    </section>
  )
}

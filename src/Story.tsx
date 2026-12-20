import './story.css'

import { motion, useMotionValueEvent, useReducedMotion, useScroll } from 'framer-motion'
import { ArrowDownRight, ArrowUpRight } from 'lucide-react'
import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Burst, Heart } from './Brand'
import { historyChapters, processSteps } from './content'
import { pageHref } from './i18n'

import ModelStage from './art/ModelStage'

const reveal = {
  initial: { y: 22, opacity: 0 },
  whileInView: { y: 0, opacity: 1 },
  viewport: { once: true, amount: .12 },
  transition: { duration: .5, ease: [.2, .75, .22, 1] as const },
}

export function CreativeProcess() {
  const { t } = useTranslation()
  const [active, choose] = useState(0)
  const step = processSteps[active]
  return (
    <section className="section process" id="processo" data-scene-step={active} aria-labelledby="process-title">
      <div className="shell story-spread">
        <motion.div className="spread-title" {...reveal}>
          <div className="kicker"><Burst/>{t('process.kicker')}</div>
          <h2 id="process-title">{t('process.headingPrefix')} <em>{t('process.headingAccent')}</em></h2>
        </motion.div>
        <ModelStage scene="process" index={active} label={t(`process.steps.${active}.model`, { defaultValue: step.model })}/>
        <div className="process-copy">
          <div className="tracklist" role="group" aria-label={t('process.tracklistAria')}>
            {processSteps.map(({ name }, i) =>
              <button type="button" key={i} aria-pressed={i === active}
                onClick={() => choose(i)} aria-controls="process-notes">
                <span>0{i + 1}</span>{t(`process.steps.${i}.name`, { defaultValue: name })}
                {active === i && <motion.i layoutId="track-needle" transition={{ type: 'spring', damping: 25, stiffness: 260 }}/>}
              </button>
            )}
          </div>
          <div id="process-notes" aria-live="polite" aria-atomic="true">
            <motion.div key={active} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: .32 }}>
              <h3>{t(`process.steps.${active}.title`, { defaultValue: step.title })}</h3>
              <p>{t(`process.steps.${active}.text`, { defaultValue: step.text })}</p>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  )
}

export function History() {
  const { t } = useTranslation()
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
          <div className="kicker"><Burst/>{t('history.kicker')}</div>
          <h2 id="history-title">{t('history.headingLine1')}<br/>{t('history.headingPrefix')} <em>{t('history.headingAccent')}</em></h2>
        </motion.div>
        <ModelStage scene="studio" index={chapter} label={t('history.modelLabel')}/>
        <div className="history-copy">
          <ol className="timeline" ref={timeline} aria-label={t('history.timelineAria')}>
            {historyChapters.map(({ title, text }, i) =>
              <li key={i}>
                <button type="button" aria-pressed={chapter === i} onClick={() => choose(i)}>
                  <Heart/>{t(`history.chapters.${i}.title`, { defaultValue: title })}
                </button>
                <p>{t(`history.chapters.${i}.text`, { defaultValue: text })}</p>
              </li>
            )}
          </ol>
          <div className="history-links">
            <a className="pill" href={pageHref('./linha-do-tempo.html')}>{t('history.ctaTimeline')} <ArrowUpRight size={19}/></a>
            <a className="story-link" href="#equipe">{t('history.ctaTeam')} <ArrowDownRight size={19}/></a>
          </div>
        </div>
      </div>
    </section>
  )
}

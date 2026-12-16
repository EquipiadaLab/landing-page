import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react'
import { createPortal } from 'react-dom'
import { ArrowUpRight, Check, LockKeyhole, X } from 'lucide-react'
import { awards, count, has, ids, type Award } from './catalog'
import { dismiss, getProgress, isOpen, nextNotice, showCollection, subscribe } from './store'
import { Emblem } from './Emblem'
import './collection.css'

export { unlock } from './store'

export function useUnlocked(id: Award) {
  return has(useSyncExternalStore(subscribe, getProgress), id)
}

export function CollectionButton({ compact, className = '' }: { compact?: boolean; className?: string }) {
  const total = count(useSyncExternalStore(subscribe, getProgress))
  return (
    <button type="button" className={'badge-trigger ' + (compact ? 'badge-trigger-compact ' : '') + className}
      aria-label={`Conquistas, ${total} de ${ids.length} desbloqueadas`} aria-haspopup="dialog"
      title="Conquistas e pistas" onClick={() => showCollection(true)}>
      <Emblem id="trophy"/>
      {!compact && <span className="badge-label">Conquistas</span>}
      <span className="badge-count">{total}/{ids.length}</span>
    </button>
  )
}

function destination(id: Award, timeline: boolean) {
  const { target } = awards[id]
  if (target === 'timeline') {
    const chapter = id === 'rewind' ? '#caminhos' : '#escola'
    return (timeline ? '' : './linha-do-tempo.html') + chapter
  }
  return (timeline ? './' : '') + '#' + target
}

function Stamp({ id, locked = false }: { id: Award; locked?: boolean }) {
  return (
    <span className="badge-stamp" aria-hidden="true">
      <Emblem id={id}/>
      {locked ? <LockKeyhole size={17}/> : <Check size={17} strokeWidth={3.4}/>}
    </span>
  )
}

function Collection({ timeline }: { timeline: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const progress = useSyncExternalStore(subscribe, getProgress)
  const total = count(progress)
  const close = () => showCollection(false)

  useLayoutEffect(() => {
    const el = dialog.current!
    el.showModal()
    return () => el.close()
  }, [])

  return (
    <dialog className="badge-book" ref={dialog} aria-labelledby="badge-title" aria-describedby="badge-caption"
      onCancel={event => { event.preventDefault(); close() }}
      onClick={event => { if (event.target === event.currentTarget) close() }}>
      <div className="badge-book-head">
        <div>
          <h2 id="badge-title">Conquistas<em>.</em></h2>
          <button type="button" className="circle" onClick={close} aria-label="Fechar conquistas"><X size={20}/></button>
        </div>
        <p id="badge-caption">
          <Emblem id="trophy"/>
          <strong>{total}/{ids.length}</strong>
          {total === ids.length ? 'Coleção completa!' : 'Cada pista leva ao seu desafio.'}
        </p>
        <div className="badge-meter" aria-hidden="true">
          {ids.map((id, i) => <span key={id} className={i < total ? 'filled' : ''}/>)}
        </div>
      </div>
      <ol className="badge-pages">
        {ids.map(id => {
          const { title, earned, clue } = awards[id]
          const done = has(progress, id)
          return (
            <li key={id}>
              <a href={destination(id, timeline)} onClick={close} className={done ? 'earned' : undefined}>
                <Stamp id={id} locked={!done}/>
                <span>
                  <span className="badge-sr">{done ? 'Desbloqueada. ' : 'Bloqueada. '}</span>
                  <strong>{!done && id === 'orbit' ? 'Guia de bolso' : title}</strong>
                  {done ? earned : clue}
                </span>
                <ArrowUpRight size={17} aria-hidden="true"/>
              </a>
            </li>
          )
        })}
      </ol>
    </dialog>
  )
}

function Notice({ id }: { id: Award }) {
  const [focused, setFocused] = useState(false)
  useEffect(() => {
    if (focused) return
    const timer = window.setTimeout(dismiss, 3600)
    return () => clearTimeout(timer)
  }, [focused])

  return (
    <div className="badge-notice" onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}>
      <button type="button" onClick={() => {
        // The notification goes away, so let the dialog return focus to
        // the persistent header button rather than a detached element.
        document.querySelector<HTMLButtonElement>('.badge-trigger')?.focus({ preventScroll: true })
        showCollection(true)
      }} aria-haspopup="dialog">
        <Stamp id={id}/>
        <span>Conquista desbloqueada<strong>{awards[id].title}</strong></span>
      </button>
      <button type="button" onClick={dismiss} aria-label="Dispensar aviso"><X size={17}/></button>
    </div>
  )
}

interface Props {
  timeline?: boolean
  className?: string
  playing?: boolean
}

// Mount once per page. Notifications wait until the game dialog closes so
// the player's view and controls stay unobstructed during a run.
export function Achievements({ timeline = false, playing = false, className }: Props) {
  const open = useSyncExternalStore(subscribe, isOpen)
  const notice = useSyncExternalStore(subscribe, nextNotice)
  const active = !playing && notice

  return <>
    <CollectionButton className={className}/>
    {createPortal(<>
      {open && <Collection timeline={timeline}/>}
      <div className="badge-sr" role="status">{active && 'Conquista desbloqueada. ' + awards[active].title}</div>
      {active && <Notice id={active} key={active}/>}
    </>, document.getElementById('root') ?? document.body)}
  </>
}

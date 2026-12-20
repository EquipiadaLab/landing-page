import { memo, useLayoutEffect, useRef, useState } from 'react'
import { Camera, CassetteTape, ChevronLeft, ChevronRight, Images, X, ZoomIn } from 'lucide-react'
import { motion, useReducedMotion, useScroll, useTransform, type MotionStyle } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import type { AlbumPhoto, Chapter } from './chapters'
import Scenes from './Scenes'
import './album.css'

const number = (n: number) => String(n).padStart(2, '0')

function Photograph({ photo, index }: { photo: AlbumPhoto; index: number }) {
  const { t } = useTranslation()
  const [failed, setFailed] = useState(false)
  if (photo.src && !failed) {
    return <img src={photo.src} alt={photo.alt || photo.caption} loading="lazy" onError={() => setFailed(true)}/>
  }
  return (
    <span className="album-placeholder" aria-hidden="true">
      {photo.illustration !== undefined
        ? <Scenes name={photo.illustration}/>
        : <><Camera strokeWidth={1.6}/><small>{t('chronicle.photoPlaceholder', { number: number(index + 1) })}</small></>}
    </span>
  )
}

interface Frame {
  photo: AlbumPhoto
  date: string
}

function Viewer({ frames, label, start, close }: {
  frames: Frame[]
  label: string
  start: number
  close: () => void
}) {
  const { t } = useTranslation()
  const dialog = useRef<HTMLDialogElement>(null)
  const touch = useRef<{ x: number; y: number } | null>(null)
  const [index, setIndex] = useState(start)
  const { photo, date } = frames[index]
  const change = (by: number) => setIndex(i => (i + by + frames.length) % frames.length)

  useLayoutEffect(() => {
    const el = dialog.current!
    el.showModal()
    return () => el.close()
  }, [])

  return (
    <dialog ref={dialog} className="album-viewer" aria-label={t('chronicle.albumViewerAria', { label })}
      onCancel={e => { e.preventDefault(); close() }}
      onClick={e => { if (e.target === e.currentTarget) close() }}
      onKeyDown={e => {
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
          e.preventDefault()
          change(e.key === 'ArrowRight' ? 1 : -1)
        }
      }}>
      <div className="viewer-bar">
        <span className="kicker"><Images size={20}/>{label}</span>
        <button className="circle" aria-label={t('chronicle.closeAlbumAria')} onClick={close}><X size={20}/></button>
      </div>
      <figure aria-live="polite" aria-atomic="true"
        onPointerDown={e => {
          if (e.isPrimary && e.button === 0) {
            touch.current = { x: e.clientX, y: e.clientY }
            e.currentTarget.setPointerCapture(e.pointerId)
          }
        }}
        onPointerCancel={() => { touch.current = null }}
        onPointerUp={e => {
          const start = touch.current
          touch.current = null
          if (!start) return
          const dx = e.clientX - start.x
          if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(e.clientY - start.y)) change(dx < 0 ? 1 : -1)
        }}>
        <div className="viewer-image" key={index} data-color={index % 3}>
          <Photograph photo={photo} index={index}/>
        </div>
        <figcaption>{photo.caption}<small>{date}</small></figcaption>
      </figure>
      <div className="viewer-bar">
        <button className="circle" aria-label={t('chronicle.prevPhotoAria')} onClick={() => change(-1)}><ChevronLeft/></button>
        <span className="kicker">{number(index + 1)} / {number(frames.length)}</span>
        <button className="circle" aria-label={t('chronicle.nextPhotoAria')} onClick={() => change(1)}><ChevronRight/></button>
      </div>
    </dialog>
  )
}

const ease = [.18, .8, .25, 1] as const

function Trail() {
  const track = useRef<HTMLSpanElement>(null)
  const { scrollYProgress } = useScroll({ target: track, offset: ['start .55', 'end .55'] })
  return (
    <span className="entry-trail" ref={track} aria-hidden="true">
      <motion.span style={{ scaleY: scrollYProgress }}/>
    </span>
  )
}

function Spread({ photos, frames, open }: {
  photos: AlbumPhoto[]
  frames: Frame[]
  open: (index: number) => void
}) {
  const { t } = useTranslation()
  const spread = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: spread, offset: ['start end', 'end .9'] })
  const deal = useTransform(scrollYProgress, [0, 1], [0, 1], { ease: t => 1 - (1 - t) ** 2 })
  return (
    <motion.div className="photo-spread" ref={spread} style={{ '--deal': reduce ? 1 : deal } as MotionStyle}>
      {photos.map((photo, i) => {
        const position = frames.findIndex(frame => frame.photo === photo)
        return (
          <button key={position} className="print-photo" type="button" aria-haspopup="dialog"
            aria-label={t('chronicle.zoomPhotoAria', { caption: photo.caption })} onClick={() => open(position)}>
            <span className="print-image" data-color={i % 3}>
              <Photograph photo={photo} index={position}/>
              <span className="print-zoom"><ZoomIn size={18}/></span>
            </span>
            <span className="print-caption">{photo.caption}</span>
          </button>
        )
      })}
    </motion.div>
  )
}

function Album({ chapter, index }: { chapter: Chapter; index: number }) {
  const { t } = useTranslation()
  const [opened, setOpened] = useState<number | null>(null)
  const reduce = useReducedMotion()
  const frames = chapter.moments.flatMap(({ photos, date }) => photos.map(photo => ({ photo, date })))

  return (
    <section className="album" id={chapter.id} aria-labelledby={'album-' + chapter.id}>
      <div className="shell">
        <div className="album-heading">
          <h2 className="kicker" id={'album-' + chapter.id}>
            <CassetteTape aria-hidden="true"/>{t('chronicle.tapeHeading', { number: number(index + 1) })} <span>/</span> {chapter.label}
          </h2>
          <button type="button" aria-label={t('chronicle.openAlbumAria', { label: chapter.label })} aria-haspopup="dialog" onClick={() => setOpened(0)}>
            <Images size={18}/>{t('chronicle.photosCount', { count: frames.length })}
          </button>
          <motion.span className="album-rule" aria-hidden="true" initial={reduce ? false : { scaleX: 0 }}
            whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ duration: .8, ease }}/>
        </div>
        <div className="album-entries">
          {chapter.moments.map((moment, i) => (
            <motion.article className="album-entry" key={i}
              initial={reduce ? false : 'waiting'} whileInView="reading" viewport={{ once: true, margin: '0px 0px -5% 0px' }}>
              {!reduce && i < chapter.moments.length - 1 && <Trail/>}
              <motion.span className="entry-node" aria-hidden="true"
                variants={{ waiting: { scale: 0 }, reading: { scale: [0, 1.4, 1] } }}
                transition={{ duration: .48, ease }}/>
              <div className="entry-text">
                <motion.p className="entry-date"
                  variants={{ waiting: { opacity: 0, x: -14 }, reading: { opacity: 1, x: 0 } }}
                  transition={{ duration: .44, ease }}>{moment.date}</motion.p>
                <h3>
                  <motion.span variants={{ waiting: { y: '105%' }, reading: { y: 0 } }}
                    transition={{ duration: .59, delay: .06, ease }}>
                    {moment.title}<em>.</em>
                  </motion.span>
                </h3>
                {moment.story.map((paragraph, p) => <p key={p}>{paragraph}</p>)}
              </div>
              <Spread photos={moment.photos} frames={frames} open={setOpened}/>
            </motion.article>
          ))}
        </div>
      </div>
      {opened !== null && <Viewer label={chapter.label} frames={frames} start={opened} close={() => setOpened(null)}/>}
    </section>
  )
}

export default memo(Album)

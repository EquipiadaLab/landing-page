import { readNumber, saveNumber } from '../storage.ts'
import { awards, has, readProgress, type Award } from './catalog.ts'

const listeners = new Set<() => void>()
const saved = () => readProgress(readNumber('secrets'))
let progress = saved()
let opened = false
let notices: Award[] = []

export const getProgress = () => progress
export const isOpen = () => opened
export const nextNotice = () => notices[0]

function publish() {
  listeners.forEach(update => update())
}

// Refresh when arriving from the other page, including browser back/forward
// restores. Do not re-announce rewards earned in a different tab.
function sync() {
  const bits = saved()
  if ((progress | bits) === progress) return
  progress |= bits
  publish()
}

export function subscribe(update: () => void) {
  if (!listeners.size) {
    window.addEventListener('storage', sync)
    window.addEventListener('pageshow', sync)
    sync()
  }
  listeners.add(update)
  return () => {
    listeners.delete(update)
    if (!listeners.size) {
      window.removeEventListener('storage', sync)
      window.removeEventListener('pageshow', sync)
    }
  }
}

export function unlock(id: Award) {
  if (has(progress, id)) return false
  sync()
  if (has(progress, id)) return false
  progress |= awards[id].bit
  saveNumber('secrets', progress)
  if (!opened) notices.push(id)
  publish()
  return true
}

export function showCollection(open: boolean) {
  opened = open
  if (opened) notices = []
  publish()
}

export function dismiss() {
  notices.shift()
  publish()
}

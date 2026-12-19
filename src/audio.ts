import { accents, fills, makeBand } from './rockstar/band'

let context: AudioContext | undefined
let band: ReturnType<typeof makeBand> | undefined
let rock = false
let audible = false
const tones = new Set<OscillatorNode>()

export function silence() {
  audible = false
  band?.stop()
  tones.forEach(tone => tone.stop())
  tones.clear()
}

export function setRockSound(active: boolean) {
  if (rock === active) return
  const wasOn = audible
  silence()
  rock = active
  audible = wasOn
  if (context && audible && active) band ??= makeBand(context)
}

export function riff(play: boolean) {
  if (play && rock && audible) band?.start()
  else band?.pause()
}

export function stageSound(cue: keyof typeof accents | 'out' | 'lights') {
  if (!audible) return
  if (cue === 'out') note(190, .165, 'triangle', 0, 38)
  else if (cue === 'lights') {
    note(659, .09, 'square')
    note(523, .18, 'triangle', .075)
  } else if (rock) band?.play(accents[cue])
}

// Create or resume audio only from a deliberate click or key press.
export function enableAudio() {
  try {
    if (!window.AudioContext) return false
    context ??= new AudioContext()
    if (context.state === 'suspended') void context.resume()
    if (rock) band ??= makeBand(context)
    audible = true
    return true
  } catch {
    return false
  }
}

export function note(hz: number, time = .1, wave: OscillatorType = 'triangle', delay = 0, endHz = hz) {
  if (!context || !audible) return
  const start = context.currentTime + delay
  const osc = context.createOscillator()
  const gain = context.createGain()
  osc.type = wave
  osc.frequency.setValueAtTime(hz, start)
  osc.frequency.exponentialRampToValueAtTime(endHz, start + time)
  gain.gain.setValueAtTime(.001, start)
  gain.gain.exponentialRampToValueAtTime(wave === 'square' ? .045 : .18, start + .006)
  gain.gain.exponentialRampToValueAtTime(.001, start + time)
  osc.connect(gain).connect(context.destination)
  tones.add(osc)
  osc.onended = () => { tones.delete(osc); osc.disconnect(); gain.disconnect() }
  osc.start(start)
  osc.stop(start + time + .01)
}

export type Cue = 'start' | 'jump' | 'coin' | 'oops' | 'click' | 'win' | 'change'

export function effect(cue: Cue) {
  if (!audible) return
  if (rock && band) return band.play(fills[cue])
  switch (cue) {
    case 'change':
    case 'click': note(500, .05, 'square', 0, 800); break
    case 'oops': note(245, .35, 'square', 0, 60); break
    case 'jump': note(280, .16, 'square', 0, 880); break
    case 'coin': note(950, .06, 'square'); note(1280, .15, 'square', .055); break
    case 'start': [392, 523, 784].forEach((f, i) => note(f, .17, 'square', .08 * i)); break
    case 'win': [523, 659, 784, 1046, 784, 1046].forEach((f, i) => note(f, .22, 'square', i * .09)); break
  }
}

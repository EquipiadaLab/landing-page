import type { Cue } from '../audio.ts'

export const samples = {
  chord: 'guit_e_fifths', slide: 'guit_e_slide', kick: 'drum_bass_hard',
  snare: 'drum_snare_hard', hat: 'drum_cymbal_closed',
}
type Sound = keyof typeof samples
type Hit = [sound: Sound, volume: number, duration: number, semitones?: number, delay?: number]

// Eight bars at 120 bpm. Transpose the recorded E fifth, double the downbeats
// an octave below, then leave a gap for the drummer at the end of each phrase.
const verse = new Map([[0, 0], [3, 0], [6, 3], [8, 0], [10, 5], [14, 3],
  [16, 0], [19, 0], [22, 7], [25, 5], [28, 3], [30, -2]])
const bridge = new Map([[0, 5], [6, 5], [8, 7], [14, 7], [16, 3], [19, 3], [22, 2], [25, 0]])
export const tick = .125
export function arrangement(index: number): Hit[] {
  const slot = index % 32
  const phrase = Math.floor(index / 32) % 4
  const notes: Hit[] = []
  const pitch = (phrase === 2 ? bridge : verse).get(slot)
  if (pitch !== undefined && !(phrase === 3 && slot >= 28)) {
    const sustain = phrase === 2 && slot % 8 === 0 ? .65 : slot === 22 ? .31 : slot % 4 ? .14 : .23
    notes.push(['chord', slot % 4 ? .14 : .2, sustain, pitch])
    if (slot % 8 === 0) notes.push(['chord', .09, sustain + .07, pitch - 12])
  }
  if ([0, 6, 8, 11, 16, 19, 22, 26].includes(slot)) notes.push(['kick', .3, .33])
  if (slot % 8 === 4 || slot === 31) notes.push(['snare', slot === 31 ? .1 : .19, .19])
  if (slot % 2 === 0) notes.push(['hat', slot % 4 ? .07 : .045, .105, slot % 4 ? 0 : -3])
  if (phrase === 1 && slot === 30) notes.push(['slide', .08, .24, 5])
  if (phrase === 3 && (slot === 29 || slot === 30)) notes.push(['snare', .12, .14, slot - 30])
  return notes
}

export const fills: Record<Cue, Hit[]> = {
  click: [['hat', .13, .074, -5], ['snare', .078, .062, 6]],
  jump: [['slide', .17, .23, 9], ['kick', .13, .13, 5]],
  coin: [['chord', .13, .11, 12], ['chord', .14, .14, 19, .08]],
  oops: [['kick', .23, .26, -4], ['slide', .18, .5, -8]],
  start: [['kick', .3, .35], ['chord', .24, .46], ['snare', .13, .28, 0, .18], ['hat', .1, .18, -4, .18]],
  win: [['snare', .16, .15], ['snare', .16, .14, 3, .1], ['kick', .25, .37, 0, .2],
    ['chord', .18, .18, 3], ['chord', .23, .19, 5, .2], ['chord', .23, .72, 7, .4], ['hat', .1, .3, -7, .4]],
  change: [['kick', .18, .2], ['chord', .115, .135, 5]],
}

export const accents: Record<'draw' | 'strike' | 'last' | 'stow', Hit[]> = {
  draw: [['snare', .1, .15, 1], ['slide', .105, .45, 6], ['snare', .12, .15, 3, .15]],
  strike: [['kick', .32, .42], ['chord', .26, 1.08], ['chord', .12, .78, -12], ['hat', .16, .25, -8], ['snare', .12, .25, -1, .035]],
  last: [['chord', .22, .59, -2], ['snare', .15, .24, -2], ['kick', .27, .38], ['hat', .11, .2, -4]],
  stow: [['slide', .09, .37, -6], ['kick', .11, .2, -6, .21]],
}

let epoch: number | null = null
let clock: AudioContext | undefined
export function bandBeat(seconds: number) {
  return epoch === null || !clock ? seconds * 2 : Math.max(0, clock.currentTime - epoch) * 2
}

// Keep the first interaction audible on slow networks and browsers without FLAC.
function substitute(context: AudioContext, name: Sound) {
  const rate = context.sampleRate
  const buffer = context.createBuffer(1, rate, rate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < rate; i++) {
    const t = i / rate
    const phase = Math.PI * 2 * (82.4 + (name === 'slide' ? t * 210 : 0)) * t
    const noise = Math.random() * 2 - 1
    if (name === 'kick') data[i] = Math.sin(phase * .63 + 4 * (1 - Math.exp(-65 * t))) * Math.exp(-14 * t)
    else if (name === 'snare') data[i] = (noise + Math.sin(phase * 2.15) * .5) * Math.exp(-23 * t)
    else if (name === 'hat') data[i] = noise * Math.exp(-43 * t)
    else data[i] = Math.tanh(3 * Math.sin(phase) + 1.7 * Math.sin(phase * 1.5)) * Math.exp(-5 * t)
  }
  return buffer
}

export function makeBand(context: AudioContext) {
  const sounds = new Map<Sound, AudioBuffer>()
  const bus = context.createGain()
  const amp = context.createWaveShaper()
  amp.curve = Float32Array.from({ length: 2049 }, (_, i) => .34 * Math.tanh((i / 1024 - 1) * 13))
  const cab = context.createBiquadFilter()
  cab.frequency.value = 3900
  amp.connect(cab).connect(bus)
  bus.gain.value = .7
  bus.connect(context.destination)
  const effects = new Set<AudioBufferSourceNode>()
  const backing = new Set<AudioBufferSourceNode>()
  for (const name of Object.keys(samples) as Sound[]) {
    fetch('./rockstar/' + samples[name] + '.flac')
      .then(res => {
        if (!res.ok) throw Error('Sample ' + name)
        return res.arrayBuffer()
      })
      .then(bytes => context.decodeAudioData(bytes))
      .then(buffer => {
        // Leave headroom for the kit. Trim silence just before the pick hits.
        const first = buffer.getChannelData(0)
        const start = Math.max(0, first.findIndex(v => Math.abs(v) > .025) - 100)
        const clip = context.createBuffer(buffer.numberOfChannels, buffer.length - start, buffer.sampleRate)
        let peak = .1
        for (const v of first) peak = Math.max(peak, Math.abs(v))
        for (let c = 0; c < buffer.numberOfChannels; c++) {
          const source = buffer.getChannelData(c)
          const data = clip.getChannelData(c)
          for (let i = 0; i < data.length; i++) data[i] = source[i + start] / peak
        }
        sounds.set(name, clip)
      })
      .catch(() => { /* The synthesized voice remains available. */ })
  }

  function play(notes: Hit[], at = context.currentTime, voices = effects) {
    for (const [name, level, length, semitones = 0, delay = 0] of notes) {
      const start = at + delay
      if (!sounds.has(name)) sounds.set(name, substitute(context, name))
      const source = context.createBufferSource()
      source.buffer = sounds.get(name)!
      source.playbackRate.value = 2 ** (semitones / 12)
      const volume = context.createGain()
      const guitar = name === 'chord' || name === 'slide'
      const amount = guitar ? level * .6 : level
      volume.gain.setValueAtTime(0, start)
      volume.gain.linearRampToValueAtTime(amount, start + .003)
      volume.gain.setValueAtTime(amount, start + length * .55)
      volume.gain.exponentialRampToValueAtTime(.0001, start + length)
      source.connect(volume).connect(guitar ? amp : bus)
      voices.add(source)
      source.onended = () => { voices.delete(source); source.disconnect(); volume.disconnect() }
      source.start(start)
      source.stop(start + length + .01)
    }
  }

  let timer = 0
  function pause() {
    window.clearInterval(timer)
    timer = 0
    epoch = null
    clock = undefined
    backing.forEach(source => source.stop())
    backing.clear()
  }
  function stop() {
    pause()
    effects.forEach(source => source.stop())
    effects.clear()
  }
  function start() {
    if (timer) return
    let index = 0
    clock = context
    epoch = context.currentTime + .025
    const beginning = epoch
    function schedule() {
      const now = context.currentTime
      // Do not replay a backlog after the document or audio driver was suspended.
      index = Math.max(index, Math.floor((now - beginning) / tick))
      while (beginning + index * tick < now + .16) {
        play(arrangement(index), Math.max(now, beginning + index * tick), backing)
        index++
      }
    }
    timer = window.setInterval(schedule, 45)
    schedule()
  }
  return { play, pause, stop, start }
}

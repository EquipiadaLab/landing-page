let context: AudioContext | undefined

// Create or resume audio only from a deliberate click or key press.
export function enableAudio() {
  try {
    if (!window.AudioContext) return false
    context ??= new AudioContext()
    if (context.state === 'suspended') void context.resume()
    return true
  } catch {
    return false
  }
}

export function note(hz: number, time = .1, wave: OscillatorType = 'triangle', delay = 0, endHz = hz) {
  if (!context || context.state !== 'running') return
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
  osc.start(start)
  osc.stop(start + time + .01)
}

export type Cue = 'start' | 'jump' | 'coin' | 'oops' | 'click' | 'win'

export function effect(cue: Cue) {
  switch (cue) {
    case 'click': note(500, .05, 'square', 0, 800); break
    case 'oops': note(245, .35, 'square', 0, 60); break
    case 'jump': note(280, .16, 'square', 0, 880); break
    case 'coin': note(950, .06, 'square'); note(1280, .15, 'square', .055); break
    case 'start': [392, 523, 784].forEach((f, i) => note(f, .17, 'square', .08 * i)); break
    case 'win': [523, 659, 784, 1046, 784, 1046].forEach((f, i) => note(f, .22, 'square', i * .09)); break
  }
}

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Box3, Group, Vector3 } from 'three'
import { accents, arrangement, bandBeat, fills, makeBand, samples, tick } from '../src/rockstar/band.ts'
import { poseSolo, downbeat } from '../src/rockstar/solo.ts'
import { makeMascot } from '../src/art/mascot3d.ts'
import { framing, makePerformer } from '../src/art/scenePoses.ts'

test('the band has local recordings for every effect and a 16-second loop with a bridge', () => {
  assert.equal(128 * tick, 16)
  const loop = Array.from({ length: 128 }, (_, i) => arrangement(i))
  assert.notDeepEqual(loop.slice(0,32), loop.slice(64,96))
  loop.forEach((hits, i) => assert.deepEqual(hits, arrangement(i + 128)))
  assert.deepEqual(Object.keys(fills).sort(), ['change', 'click', 'coin', 'jump', 'oops', 'start', 'win'])
  const used = new Set()
  for (const [name, gain, length] of [...loop, ...Object.values(fills), ...Object.values(accents)].flat()) {
    assert.ok(samples[name] && gain > 0 && gain <= .35 && length > 0)
    used.add(name)
  }
  assert.equal(used.size, Object.keys(samples).length)
  for (const name of used) {
    const flac = readFileSync(new URL('../public/rockstar/' + samples[name] + '.flac', import.meta.url))
    assert.equal(flac.toString('ascii', 0, 4), 'fLaC')
    assert.ok(flac.length > 1024)
  }
})

function soloist() {
  const { rig, group } = makeMascot({ head: new Group(), eyes: new Group(), gaze: new Group(), shades: new Group() })
  const play = (change, p) => {
    const beat = poseSolo(rig, change, p)
    group.updateMatrixWorld(true)
    return beat
  }
  const palm = arm => rig.guitar.worldToLocal(arm.end.localToWorld(new Vector3(0, 40, 0)))
  return { rig, play, palm }
}

test('the stage actor draws the guitar, lands on the same floor and takes it off before the salute', () => {
  const { rig, play } = soloist()
  const floor = () => new Box3().setFromObject(rig.leading.end, true).min.y
  play('enter', .16)
  const start = floor()
  assert.ok(rig.face.eyes.visible && !rig.guitar.visible && !rig.face.shades.visible)
  play('enter', .34)
  assert.ok(rig.guitar.visible && rig.guitar.position.z < 0)
  assert.ok(Math.abs(floor() - start) < .01)
  const jump = play('enter', downbeat.enter)
  assert.ok(jump.up > .98 && jump.strike > .85 && floor() > start + 100)
  assert.ok(rig.guitar.position.z > 0 && rig.face.shades.visible && !rig.face.eyes.visible)
  play('enter', .8)
  assert.ok(Math.abs(floor() - start) < .01)
  const final = play('leave', downbeat.leave)
  assert.ok(final.strike > .85 && !final.up && rig.guitar.visible)
  play('leave', .71)
  assert.ok(!rig.guitar.visible && !rig.face.shades.visible && rig.face.eyes.visible)
  assert.ok(rig.right.target.y > 40)
})

test('both cuts keep one glove on the fretboard and the other in front of the bridge', () => {
  const { rig, play, palm } = soloist()
  for (const change of ['enter', 'leave']) {
    for (let i = 10; i <= 90; i++) {
      play(change, i / 100)
      if (!rig.guitar.visible || rig.guitar.position.z < 10) continue
      const fret = palm(rig.right)
      assert.ok(Math.abs(fret.x - 194) < 12 && Math.abs(fret.y) < 12 && fret.z > 15 && fret.z < 45)
    }
    play(change, downbeat[change] + .017)
    const hand = palm(rig.left)
    assert.ok(Math.abs(hand.x) < 30 && Math.abs(hand.y) < 30 && hand.z > 23 && hand.z < 65)
  }
})

test('pausing the riff leaves game audio alone and mute stops both even if recordings fail', async t => {
  const sources = []
  const node = () => ({ connect(next) { return next }, disconnect() {} })
  const context = {
    sampleRate: 8000, currentTime: 0,
    createBiquadFilter: () => ({ ...node(), frequency: {} }),
    createWaveShaper: node,
    createGain: () => ({ ...node(), gain: { setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {} } }),
    createBuffer: (_, length) => {
      const data = new Float32Array(length)
      return { getChannelData: () => data }
    },
    createBufferSource: () => ({
      ...node(), playbackRate: {},
      start(time) { this.startTime = time; sources.push(this) },
      stop(time) { this.muted = time === undefined },
    }),
  }
  let timer
  globalThis.window = {
    setInterval(schedule) { timer = schedule; return 1 },
    clearInterval() { timer = null },
  }
  t.after(() => { delete globalThis.window })
  t.mock.method(globalThis, 'fetch', async () => ({ ok: false }))
  const band = makeBand(context)
  band.start()
  assert.ok(sources.length > 0)
  const first = sources.length
  band.start()
  assert.equal(sources.length, first)
  context.currentTime = 30.525
  timer()
  assert.equal(bandBeat(0), 61)
  assert.ok(sources.slice(first).every(source => source.startTime >= context.currentTime))
  const backing = sources.slice()
  band.play(fills.start)
  const effects = sources.slice(backing.length)
  for (const source of sources) assert.ok(source.buffer.getChannelData(0).some(v => Math.abs(v) > .05))
  band.pause()
  assert.equal(timer, null)
  assert.ok(backing.every(source => source.muted))
  assert.ok(effects.length && effects.every(source => !source.muted))
  assert.equal(bandBeat(2), 4)
  band.start()
  band.stop()
  assert.ok(sources.every(source => source.muted))
})

function performer() {
  const actor = makePerformer({ head: new Group(), eyes: new Group(), gaze: new Group(), shades: new Group() })
  function frame(act, overrides = {}) {
    actor.pose({ act, time: 1, age: 2, beat: 2, cover: 0, index: 0, gaze: 0, rock: false, ...overrides })
    actor.group.updateMatrixWorld(true)
    return actor.rig.left.end.getWorldPosition(new Vector3())
  }
  return { ...actor, frame }
}

test('each appearance has a local action and the shared rig resets when swapping scenes', () => {
  const { rig, frame } = performer()
  const photo = frame('photo')
  assert.ok(frame('photo', { age: .52 }).y > photo.y + 100)
  const stamp = frame('stamp')
  assert.ok(frame('stamp', { cover: 1 }).y > stamp.y + 85)
  frame('scout', { gaze: 1 })
  assert.ok(rig.face.head.rotation.y > 0)
  frame('scout', { gaze: -1 })
  assert.ok(rig.face.head.rotation.y < 0)
  const drums = frame('drums', { rock: true, beat: .5 })
  assert.ok(frame('drums', { rock: true, beat: 1.5 }).distanceTo(drums) > 30)
  assert.ok(rig.face.shades.visible && !rig.face.eyes.visible)
  frame('victory', { age: .52 })
  assert.ok(rig.leading.shoulder.visible && rig.body.position.y > 50)
  assert.ok(frame('photo').distanceTo(photo) < 1e-6)
  assert.ok(!rig.leading.shoulder.visible && !rig.face.shades.visible && rig.face.eyes.visible)
})

test('articulated gloves fit every local canvas throughout the entrance and at rest', () => {
  const { rig, frame } = performer()
  for (const [act, { half, center, height }] of Object.entries(framing)) {
    const h = half * height / 190
    for (const rock of [true, false]) for (let i = 0; i <= 24; i++) {
      frame(act, { age: i / 12, time: i / 12, beat: i / 6, cover: i / 24, index: i % 3, gaze: Math.sin(i), rock })
      for (const wrist of [rig.left.end, rig.right.end]) {
        const { min, max } = new Box3().setFromObject(wrist, true)
        assert.ok(min.x > -half && max.x < half && max.y < center + h && min.y > center - h, act + ' ' + i)
      }
    }
  }
})

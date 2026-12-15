import { test } from 'node:test'
import assert from 'node:assert/strict'
import { inspectionBlend, locate, traverse } from '../src/art/journeyPath.ts'
import { createLocomotion } from '../src/art/locomotion.ts'

const from = { act: 'projetos', at: 500, x: 241, y: 900, width: 152, side: -1, before: 100, after: 110 }
const to = { act: 'processo', at: 1700, x: 1030, y: 2110, width: 196, side: 1, before: 140, after: 110 }

test('the inspection model replaces the travelling mascot even above its stop', () => {
  assert.equal(inspectionBlend(900, 328, 844), 0)
  assert.equal(inspectionBlend(242, 328, 844), 1)
  assert.equal(inspectionBlend(39, 328, 844), 1)
  const leaving = inspectionBlend(-165, 328, 844)
  assert.ok(leaving > 0 && leaving < 1)
  assert.equal(inspectionBlend(-328, 328, 844), 0)
})

test('the route holds at the artwork and keeps space to travel between close stops', () => {
  const stops = [from, to]
  assert.equal(locate(stops, 0).from, from)
  assert.equal(locate(stops, 600).phase, 0)
  assert.equal(locate(stops, 1570).phase, 1)
  assert.equal(locate(stops, 3000).to, to)
  const close = [from, { ...to, at: 510 }]
  const mid = locate(close, 505)
  assert.ok(mid.start < 505 && mid.finish > 505)
  assert.ok(Math.abs(mid.phase - .5) < .001)
})

test('the mascot crosses columns in the clear band and stays beside expanded notes', () => {
  const next = { ...to, at: to.at + 1200, y: to.y + 1200 }
  const stops = [from, next]
  const seam = 2480
  let crossed = false
  for (let scroll = 500; scroll < next.at; scroll++) {
    const { phase, start, finish } = locate(stops, scroll)
    const center = (seam - start - 410) / (finish - start)
    const point = traverse(from, next, phase, 1280, 80, seam, scroll + 410, center, false)
    if (point.x > 300 && point.x < 1000) {
      crossed = true
      assert.ok(Math.abs(point.y - seam) <= 18)
    }
    if (scroll === 1350) {
      assert.ok(point.x < 80)
      assert.ok(Math.abs(point.y - scroll - 410) < 1)
    }
  }
  assert.ok(crossed)
})

test('mobile flight is continuous, with room to jump between sections', () => {
  const a = { ...from, x: 172, width: 100, side: 1 }
  const b = { ...to, x: 284, width: 120 }
  let last = a
  for (let i = 0; i <= 1000; i++) {
    const p = i / 1000
    const point = traverse(a, b, p, 390, 21, 1500, 900 + 1200 * p, .5, true)
    assert.ok(point.x + .5 * point.width <= 390.01)
    assert.ok(Math.hypot(point.x - last.x, point.y - last.y) < 6)
    if (i === 500) assert.ok(point.width > 84 && point.x < 300)
    last = point
  }
  assert.deepEqual(last, b)
})

test('a cartwheel finishes in both directions after scrolling pauses', () => {
  for (const sign of [-1, 1]) {
    const step = createLocomotion()
    const phase = p => sign === 1 ? p : 1 - p
    step(0, 'projetos', phase(.1), 0, 0)
    const tick = elapsed => step(.05 + elapsed, 'projetos', phase(.2), 0, 0)
    tick(0)
    assert.ok(tick(.07).compression > .6)
    const mid = tick(.30)
    assert.ok(mid.airborne > .99 && sign * mid.roll > 3)
    let rest
    for (let i = 19; i < 80; i++) rest = tick(i / 60)
    assert.ok(Math.abs(rest.roll - sign * 2 * Math.PI) < .001)
    assert.ok(rest.power < .001 && Math.abs(rest.hop) < .001)
  }
})

test('different legs spin around different axes and absorb the landing', () => {
  for (const [leg, axis] of [['historia', 'pitch'], ['bastidores', 'yaw']]) {
    const step = createLocomotion()
    step(0, leg, 0, 0, 0)
    step(.05, leg, .17, 0, 0)
    assert.ok(Math.abs(step(.35, leg, .5, 0, 0)[axis]) > 2.8)
    step(.65, leg, .92, 0, 0)
    assert.ok(step(.745, leg, 1, 0, 0).compression > .95)
  }
})

test('travel changes the stride while a new row or a suspended tab resets motion', () => {
  const step = createLocomotion()
  const idle = step(0, 'projetos', 1, 0, 0)
  const nextRow = step(.02, 'projetos', 0, 0, 0)
  assert.equal(nextRow.speed, 0)
  assert.equal(nextRow.airborne, 0)
  const hop = step(.04, 'projetos', 0, 1, 1)
  assert.ok(hop.heading > 0 && hop.power > idle.power && Math.abs(hop.stride) > .1)
  step(.08, 'projetos', .18, 0, 0)
  const resumed = step(3, 'projetos', .5, 0, 0)
  assert.equal(resumed.speed, 0)
  assert.equal(resumed.power, 0)
  assert.equal(resumed.airborne, 0)
})

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { advance, inspectionBlend, locate, travelSpeed, traverse } from '../src/art/journeyPath.ts'
import { createLocomotion } from '../src/art/locomotion.ts'
import { makeChain } from '../src/art/mascotRig.ts'
import { Group, Vector3, Quaternion, Euler } from 'three'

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

test('long crossings respect size and frame time in either direction without cutting through copy', () => {
  assert.ok(travelSpeed(48) < travelSpeed(130))
  for (const dt of [1 / 30, 1 / 60, 1 / 120]) {
    const path = p => traverse(from, to, p, 1280, 80, 1500, 900 + p * 1200, .5, false)
    for (const sign of [1, -1]) {
      let cursor = sign > 0 ? 0 : 1
      const goal = 1 - cursor
      for (let elapsed = 0; cursor !== goal && elapsed < 5; elapsed += dt) {
        const before = path(cursor)
        const next = advance(cursor, cursor + sign * Math.min(dt * 2, Math.abs(goal - cursor)), dt, path)
        assert.ok((next - cursor) * sign > 0)
        const after = path(next)
        assert.ok(Math.abs(after.x - before.x) <= dt * travelSpeed(before.width))
        if (after.x > 300 && after.x < 1000) assert.ok(Math.abs(after.y - 1500) <= 12)
        cursor = next
      }
      assert.equal(cursor, goal)
    }
  }
})

test('the last cover exits on the process side instead of recrossing the entire row', () => {
  const row = { ...from, x: 1030, posters: [{ id: 'a', center: 241 }, { id: 'b', center: 1030 }] }
  for (let i = 0; i < 100; i++) {
    const p = i / 100
    const point = traverse(row, to, p, 1280, 80, 1500, 900 + p * 1200, .5, false)
    assert.ok(point.x >= row.x)
    if (p < .24) assert.equal(point.y, row.y)
  }
})

test('hovering a moving card and scrolling share one frame of travel', () => {
  const origin = { x: 65, y: 810, width: 140 }
  const dt = 1 / 60
  const offset = dt * travelSpeed(origin.width) * .75
  const path = at => ({ ...origin, x: origin.x + offset + at })
  const next = advance(0, 100, dt, path, origin)
  assert.ok(next > 0)
  assert.ok(path(next).x - origin.x <= dt * travelSpeed(origin.width))
})

test('ultra-wide displays keep the mascot near the content margins', () => {
  const start = { ...from, x: 1000 }
  const end = { ...to, x: 2200 }
  const margin = (3200 - 1370) / 2
  for (let i = 0; i <= 100; i++) {
    const p = i / 100
    const point = traverse(start, end, p, 3200, margin, 1500, 900 + p * 1200, .5, false)
    assert.ok(point.x + point.width / 2 >= margin)
    assert.ok(point.x - point.width / 2 <= 3200 - margin)
  }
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
    assert.ok(tick(.11).compression > .6)
    let last = tick(.22)
    for (let i = 14; i < 34; i++) {
      const current = tick(i / 60)
      assert.ok(Math.abs(current.roll - last.roll) < .18)
      last = current
    }
    const mid = tick(.56)
    assert.ok(mid.airborne > .99 && sign * mid.roll > 3)
    let rest
    for (let i = 34; i < 100; i++) rest = tick(i / 60)
    assert.ok(Math.abs(rest.roll - sign * 2 * Math.PI) < .001)
    assert.ok(rest.power < .001 && Math.abs(rest.hop) < .001)
  }
})

test('different legs spin around different axes and absorb the landing', () => {
  for (const [leg, axis] of [['historia', 'pitch'], ['bastidores', 'yaw']]) {
    const step = createLocomotion()
    step(0, leg, 0, 0, 0)
    step(.05, leg, .17, 0, 0)
    step(.33, leg, .3, 0, 0)
    assert.ok(Math.abs(step(.61, leg, .5, 0, 0)[axis]) > 2.8)
    step(.92, leg, .88, 0, 0)
    step(1.17, leg, .92, 0, 0)
    assert.ok(step(1.3, leg, 1, 0, 0).compression > .95)
  }
})

test('the T-pose extends horizontally at the shoulders and vertically at the hips', () => {
  for (const side of [-1, 1]) for (const arm of [true, false]) {
    const limb = makeChain('test', side, arm, new Group())
    const position = joint => joint.getWorldPosition(new Vector3())
    const rest = position(limb.end)
    const axis = arm ? new Vector3(side, 0, 0) : new Vector3(0, -1, 0)
    const length = arm ? 84 : 78
    assert.ok(rest.distanceTo(position(limb.shoulder).addScaledVector(axis, length * 2)) < 1e-6)
    const turn = new Quaternion().setFromEuler(new Euler(.15, -.52, .18))
    limb.rotation.set(.2, .4, -.1)
    for (const reach of [75, 600]) {
      limb.target.set(side * reach, -127, 72)
      limb.solve(0, turn)
      assert.ok(Math.abs(position(limb.elbow).distanceTo(position(limb.shoulder)) - length) < 1e-6)
      assert.ok(Math.abs(position(limb.end).distanceTo(position(limb.elbow)) - length) < 1e-6)
      assert.ok(limb.end.getWorldQuaternion(new Quaternion()).angleTo(new Quaternion().setFromEuler(limb.rotation)) < 1e-6)
      if (reach === 75) assert.ok(position(limb.end).distanceTo(limb.target) < 1e-6)
    }
    limb.solve(1)
    assert.ok(position(limb.end).distanceTo(rest) < 1e-6)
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

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { advance, DURATION, jump, newRun, PLAYER_X, score } from '../src/games/physics.ts'

test('a calendar ends an idle run without tunneling', () => {
  const run = newRun()
  assert.equal(advance(run, 3), 'lost')
  assert.ok(run.elapsed < 2.1 && run.elapsed > 1.9)
})

test('a double jump is limited until the next landing', () => {
  const run = newRun()
  assert.ok(jump(run))
  advance(run, .28)
  assert.ok(jump(run))
  assert.equal(jump(run), false)
  advance(run, 1.2)
  assert.equal(run.height, 0)
  assert.ok(jump(run))
})

test('a star can only score once and never counts as a collision', () => {
  const run = newRun()
  run.items.unshift({x: PLAYER_X, y: 60, kind: 'star'})
  advance(run, .01)
  assert.equal(score(run), 25)
  advance(run, .02)
  assert.equal(run.stars, 1)
})

for (const fps of [30, 60, 120]) {
  test(`a well-timed single jump clears every calendar at ${fps} FPS`, () => {
    for (let seed = 1; seed <= 12; seed++) {
      let n = seed
      const random = () => {
        n = (n * 16807) % 2147483647
        return n / 2147483647
      }
      const run = newRun()
      let status = 'running'
      for (let i = 0; i <= DURATION * fps && status === 'running'; i++) {
        const next = run.items.find(item => item.kind === 'calendar' && item.x > PLAYER_X)
        if (next && !run.jumps && next.x - PLAYER_X <= (305 + run.elapsed * 6.5) * .38) jump(run)
        status = advance(run, 1 / fps, random)
      }
      assert.equal(status, 'win', `seed ${seed}, ended at ${run.elapsed}`)
      assert.equal(run.elapsed, DURATION)
      assert.ok(score(run) >= 300)
    }
  })
}

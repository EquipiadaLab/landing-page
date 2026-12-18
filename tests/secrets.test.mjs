import { test } from 'node:test'
import assert from 'node:assert/strict'
import { boards, fixed, rotate, scramble, trace } from '../src/games/wiring.ts'
import { advanceFlight, dropLetter, fallTime, startFlight } from '../src/games/flight.ts'

test('the first circuit teaches rotation in three clockwise moves', () => {
  const turns = scramble(0)
  const progress = () => trace(boards[0], turns).powered.size
  assert.equal(progress(), 1)
  for (const index of [1, 5, 7]) {
    const previous = progress()
    turns[index]++
    assert.ok(progress() > previous)
  }
  assert.equal(progress(), 9)
})

test('each shuffled circuit starts unlit and can be solved without moving its terminals', () => {
  boards.forEach((board, level) => {
    assert.equal(board.wires.length, board.size ** 2)
    assert.ok(board.wires.every(Boolean))
    for (const random of [0, .27, .65, .99]) {
      const turns = scramble(level, () => random)
      assert.ok(trace(board, turns).powered.size < board.wires.length)
      board.wires.forEach((mask, index) => {
        if (fixed(mask)) assert.equal(turns[index], 0)
        else turns[index] += (4 - turns[index]) % 4
      })
      assert.equal(trace(board, turns).powered.size, board.wires.length)
    }
  })
})

test('power requires two matching leads and does not wrap at the edge', () => {
  assert.equal(rotate(8, 1), 1)
  const board = { size: 2, wires: [2, 10, 8, 1] }
  assert.deepEqual([...trace(board, [0, 0, 0, 0]).powered], [0, 1])
  assert.deepEqual([...trace(board, [0, 1, 0, 0]).powered], [0])
})

test('a miss keeps the same route and prevents a second release in flight', () => {
  const first = dropLetter(startFlight())
  assert.equal(dropLetter(first), first)
  const miss = advanceFlight(first, fallTime)
  assert.equal(miss.result, 'miss')
  const retry = advanceFlight(miss, .7)
  assert.equal(retry.route, 0)
  assert.equal(retry.letter, undefined)
  assert.equal(dropLetter(retry).attempts, 2)
})

for (const fps of [30, 60, 120]) {
  test(`three correctly timed releases complete the flight at ${fps} FPS`, () => {
    let flight = startFlight()
    const tick = () => { flight = advanceFlight(flight, 1 / fps) }
    for (const [index, moment] of [1.9, 1.66, 1.33].entries()) {
      assert.equal(flight.route, index)
      for (let i = 0; i < Math.round(moment * fps); i++) tick()
      flight = dropLetter(flight)
      for (let i = 0; i < Math.ceil(fallTime * fps) + 1; i++) tick()
      assert.equal(flight.result, index === 2 ? 'won' : 'hit')
      for (let i = 0; i < fps && flight.result; i++) tick()
    }
    assert.equal(flight.attempts, 3)
    assert.equal(flight.result, 'won')
    assert.equal(advanceFlight(flight, 1), flight)
  })
}

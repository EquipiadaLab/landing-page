import { test } from 'node:test'
import assert from 'node:assert/strict'
import { awards, count, has, ids, readProgress } from '../src/achievements/catalog.ts'
import { chapterFromHash, memories, visitChapter } from '../src/chronicle/chapters.ts'

test('the previous three secret bits keep their meanings', () => {
  assert.equal(count(7), 3)
  assert.equal(awards.arcade.bit, 1)
  assert.equal(awards.hearts.bit, 2)
  assert.equal(awards.shades.bit, 4)
  assert.equal(readProgress(2 ** 25 + 7), 7)
  for (const invalid of [-1, 2.5, NaN, Infinity]) assert.equal(readProgress(invalid), 0)
})

test('each award has its own bit, destination and clue', () => {
  for (const id of ids) {
    const { bit, target, clue } = awards[id]
    assert.equal(count(bit), 1)
    assert.equal(bit & (bit - 1), 0)
    assert.ok(target && clue)
  }
})

test('old saves ignore retired challenges without moving the memory, team and timeline awards', () => {
  const legacy = 16 | 32 | 64 | 128 | 256 | 512
  const progress = readProgress(legacy)
  assert.equal(readProgress(32 | 64), 0)
  assert.equal(count(progress), 4)
  for (const id of ['memory', 'squad', 'timeline', 'rewind']) assert.ok(has(progress, id))
  assert.equal(awards.memory.target, 'equipe')
  const fullLegacy = readProgress(1023)
  assert.equal(count(fullLegacy), 8)
  assert.ok(!has(fullLegacy, 'circuit'))
  assert.ok(!has(fullLegacy, 'airmail'))
  assert.equal(count(fullLegacy | awards.circuit.bit | awards.airmail.bit), ids.length)
})

// Each entry page loads its own module but shares this origin's storage.
function mockBrowser(t, initial) {
  const values = new Map([['equipiada-secrets', String(initial)]])
  const storage = {
    getItem: key => values.get(key),
    setItem: (key, value) => values.set(key, value),
  }
  for (const [key, value] of [['localStorage', storage], ['window', new EventTarget()]]) {
    const previous = Object.getOwnPropertyDescriptor(globalThis, key)
    Object.defineProperty(globalThis, key, { configurable: true, value })
    t.after(() => {
      if (previous) Object.defineProperty(globalThis, key, previous)
      else delete globalThis[key]
    })
  }
  return storage
}

test('unlock notices queue once in order and clear when opening the collection', async t => {
  const storage = mockBrowser(t, 7)
  const page = await import('../src/achievements/store.ts?queue')
  assert.equal(page.unlock('arcade'), false)
  assert.equal(page.nextNotice(), undefined)
  assert.equal(page.unlock('memory'), true)
  assert.equal(page.unlock('memory'), false)
  assert.equal(page.unlock('squad'), true)
  assert.equal(page.nextNotice(), 'memory')
  page.dismiss()
  assert.equal(page.nextNotice(), 'squad')
  page.showCollection(true)
  assert.ok(page.isOpen())
  assert.equal(page.nextNotice(), undefined)
  assert.equal(count(Number(storage.getItem('equipiada-secrets'))), 5)
})

test('the two pages merge discoveries and refresh on history traversal without replaying notices', async t => {
  mockBrowser(t, 0)
  const home = await import('../src/achievements/store.ts?home')
  const timeline = await import('../src/achievements/store.ts?timeline')
  const unsubscribe = home.subscribe(() => {})
  assert.ok(home.unlock('memory'))
  assert.ok(timeline.unlock('rewind'))
  assert.ok(has(timeline.getProgress(), 'memory'))
  window.dispatchEvent(new Event('pageshow'))
  assert.ok(has(home.getProgress(), 'rewind'))
  home.dismiss()
  assert.equal(home.nextNotice(), undefined)
  timeline.unlock('timeline')
  window.dispatchEvent(new Event('storage'))
  assert.equal(count(home.getProgress()), 3)
  assert.equal(home.unlock('timeline'), false)
  unsubscribe()
})

test('all awards can be earned in memory when storage is blocked', async t => {
  const storage = mockBrowser(t, 0)
  storage.getItem = storage.setItem = () => { throw new Error('Storage disabled') }
  const page = await import('../src/achievements/store.ts?blocked')
  for (const id of ids) assert.equal(page.unlock(id), true)
  assert.equal(count(page.getProgress()), ids.length)
  for (const id of ids) assert.equal(page.unlock(id), false)
})
test('chapter links remain distinct and unknown links open the school scene', () => {
  assert.equal(chapterFromHash(''), 0)
  assert.equal(chapterFromHash('#unknown'), 0)
  memories.forEach(({id}, i) => assert.equal(chapterFromHash('#' + id), i))
})

test('visiting just the last chapter cannot unlock the full retrospective', () => {
  let state = visitChapter(0, 3)
  for (const index of [3, 1, 1, 0]) {
    state = visitChapter(state.seen, index)
    assert.equal(state.complete, false)
  }
  assert.equal(visitChapter(state.seen, 2).complete, true)
})


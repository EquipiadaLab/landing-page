import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { projetos } from '../src/projects.ts'
import { processSteps, redesEVitrines } from '../src/content.ts'
import { memories } from '../src/chronicle/chapters.ts'

test('process steps point to real project cards and secrets stay outside the portfolio', () => {
  const ids = new Set(projetos.map(p => 'projeto-' + p.id))
  assert.equal(ids.size, projetos.length)
  for (const step of processSteps) assert.ok(ids.has(step.link), step.link)
  for (const old of ['laboratorio', 'projeto-memory', 'projeto-beat', 'projeto-orbit']) {
    assert.ok(!ids.has(old))
    assert.ok(!redesEVitrines.some(channel => channel.url === '#' + old))
  }
})

test('project covers exist locally and repositories belong to just one card', () => {
  const repos = new Set()
  for (const { capa, repositorios } of projetos) {
    if (capa?.startsWith('./')) assert.ok(existsSync(new URL('../public/' + capa, import.meta.url)), capa)
    for (const { url, rotulo } of repositorios ?? []) {
      assert.equal(new URL(url).protocol, 'https:')
      assert.ok(rotulo.trim())
      assert.ok(!repos.has(url), url)
      repos.add(url)
    }
  }
  const gameLogg = projetos.find(p => p.id === 'game-logg')
  assert.deepEqual(gameLogg.repositorios.map(repo => new URL(repo.url).pathname).sort(), [
    '/rober122pst/game-logg-api', '/rober122pst/game-logg-app',
  ])
})

test('the three vector covers expose their animated layers as distinct SVG fragments', () => {
  const layers = {
    'pent-ia': ['background', 'board', 'knight', 'glints', 'impact'],
    'game-logg': ['background', 'cases', 'pad', 'cable', 'glints', 'impact'],
    hermes: ['background', 'orbit', 'starfield', 'engine', 'ship', 'streaks'],
  }
  for (const [name, ids] of Object.entries(layers)) {
    const file = new URL('../public/projetos/' + name + '.svg', import.meta.url)
    const svg = readFileSync(file, 'utf8')
    const fragments = [...svg.matchAll(/\bid="([^"]+)"/g)].map(match => match[1])
    assert.equal(new Set(fragments).size, fragments.length)
    for (const id of ids) assert.ok(fragments.includes(id), name + '#' + id)
  }
})

test('each period has dated stories and captioned photos or placeholders', () => {
  for (const { moments, id, intro } of memories) {
    assert.ok(intro.trim() && moments.length >= 2, id)
    for (const { date, title, story, photos } of moments) {
      assert.ok(date.trim() && title.trim(), id)
      assert.ok(story.length >= 2 && story.every(text => text.trim()), title)
      assert.ok(photos.length >= 3, title)
      for (const { src, caption } of photos) {
        assert.ok(caption.trim(), title)
        if (src.startsWith('./')) assert.ok(existsSync(new URL('../public/' + src, import.meta.url)), src)
      }
    }
  }
})

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { projetos } from '../src/projects.ts'
import { processSteps, redesEVitrines } from '../src/content.ts'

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

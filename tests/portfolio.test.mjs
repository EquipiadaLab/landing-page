import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { projetos } from '../src/projects.ts'
import { processSteps, redesEVitrines, team } from '../src/content.ts'
import { anchors, memberPosition, rosters } from '../src/roster.ts'
import { memories } from '../src/chronicle/chapters.ts'

test('process steps have descriptions, optional links point to projects and secrets stay outside the portfolio', () => {
  const ids = new Set(projetos.map(p => 'projeto-' + p.id))
  assert.equal(ids.size, projetos.length)
  for (const step of processSteps) {
    assert.ok(step.title.trim() && step.text.trim())
    if (step.link !== undefined) assert.ok(ids.has(step.link), step.link)
  }
  for (const old of ['laboratorio', 'projeto-memory', 'projeto-beat', 'projeto-orbit']) {
    assert.ok(!ids.has(old))
    assert.ok(!redesEVitrines.some(channel => channel.url === '#' + old))
  }
})

test('all ten profiles have bios, skills and valid local portraits or placeholders', () => {
  assert.equal(team.length, 10)
  for (const { name, role, bio, skills, photo } of team) {
    assert.ok(name.trim() && role.trim() && bio.trim())
    assert.ok(skills.length && skills.every(skill => skill.trim()), name)
    if (photo.startsWith('./')) assert.ok(existsSync(new URL('../public/' + photo, import.meta.url)), photo)
  }
  for (const { equipe } of projetos) {
    for (const index of equipe ?? []) assert.ok(team[index], 'Invalid member index ' + index)
  }
})

test('Interactive and Family keep distinct rosters and preserve the old profile links', () => {
  assert.deepEqual(rosters.map(({ name, members }) => [name, members.length]), [
    ['Equipiada Interactive', 7], ['Equipiada Family', 3],
  ])
  assert.equal(anchors[0], 'equipe-1')
  assert.equal(anchors[9], 'equipe-10')
  assert.equal(team[anchors.indexOf('equipe-1')].name, 'Rober')
  const all = rosters.flatMap(row => row.members)
  assert.equal(new Set(all).size, team.length)
  for (const index of all) {
    const { group, position, step } = memberPosition(index)
    assert.equal(group.members[position], index)
    assert.equal(anchors[index], 'equipe-' + (index + 1))
    assert.equal(memberPosition(step(1)).step(-1), index)
    assert.equal(memberPosition(step(-1)).group, group)
    assert.equal(memberPosition(step(1)).group, group)
  }
  assert.equal(memberPosition(6).step(1), 0)
  assert.equal(memberPosition(7).step(-1), 9)
  assert.equal(memberPosition(9).step(1), 7)
})

test('each member can independently show, hide or link their social profiles', () => {
  assert.equal(new Set(team.map(member => member.socials)).size, team.length)
  for (const { name, socials } of team) {
    for (const network of ['github', 'linkedin', 'instagram']) {
      const url = socials[network].trim()
      if (url && url !== '#') assert.equal(new URL(url).protocol, 'https:', name + ' · ' + network)
    }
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

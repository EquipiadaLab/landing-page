import { test } from 'node:test'
import assert from 'node:assert/strict'
import i18n, { detectLanguage, normalizeLanguage, setLanguage, STORAGE_KEY } from '../src/i18n/index.ts'
import { pt } from '../src/i18n/locales/pt.ts'
import { en } from '../src/i18n/locales/en.ts'
import { projetos } from '../src/projects.ts'
import { chapters, contactIdeas, historyChapters, processSteps, redesEVitrines, team, teamGroups } from '../src/content.ts'
import { ids as awardIds } from '../src/achievements/catalog.ts'
import { memories } from '../src/chronicle/chapters.ts'

function flatten(node, prefix = '', out = new Map()) {
  if (typeof node === 'string') {
    out.set(prefix, node)
    return out
  }
  if (Array.isArray(node)) {
    node.forEach((item, index) => flatten(item, `${prefix}[${index}]`, out))
    return out
  }
  for (const [key, value] of Object.entries(node)) {
    flatten(value, prefix ? `${prefix}.${key}` : key, out)
  }
  return out
}

function placeholders(text) {
  return [...text.matchAll(/\{\{(\w+)\}\}/g)].map(match => match[1]).sort()
}

test('pt and en locale dictionaries share identical key structure and interpolation variables', () => {
  const ptEntries = flatten(pt)
  const enEntries = flatten(en)

  assert.deepEqual([...ptEntries.keys()].sort(), [...enEntries.keys()].sort())

  for (const [key, ptValue] of ptEntries) {
    const enValue = enEntries.get(key)
    assert.ok(ptValue.trim().length > 0, `Empty pt string at ${key}`)
    assert.ok(enValue.trim().length > 0, `Empty en string at ${key}`)
    assert.deepEqual(
      placeholders(enValue),
      placeholders(ptValue),
      `Mismatched interpolation variables at ${key}`,
    )
  }
})

test('every data module entry has matching pt and en translations', () => {
  for (const [lang, dict] of [['pt', pt], ['en', en]]) {
    assert.equal(dict.studio.chapters.length, chapters.length, lang)
    assert.equal(dict.process.steps.length, processSteps.length, lang)
    assert.equal(dict.history.chapters.length, historyChapters.length, lang)
    assert.equal(dict.contact.ideas.length, contactIdeas.length, lang)
    assert.equal(dict.team.members.length, team.length, lang)

    for (const group of Object.keys(teamGroups)) {
      assert.ok(dict.team.groups[group]?.name && dict.team.groups[group]?.description, `${lang}: ${group}`)
    }
    for (const channel of redesEVitrines) {
      assert.ok(dict.contact.channels[channel.nome]?.name, `${lang}: channel ${channel.nome}`)
      assert.ok(dict.contact.channels[channel.nome]?.description, `${lang}: channel desc ${channel.nome}`)
    }
    for (const [i, member] of team.entries()) {
      const entry = dict.team.members[i]
      assert.equal(entry.skills.length, member.skills.length, `${lang}: member ${i} skills`)
      if (member.contribution) assert.ok(entry.contribution?.trim(), `${lang}: member ${i} contribution`)
    }
    for (const work of projetos) {
      const entry = dict.projects.items[work.id]
      assert.ok(entry, `${lang}: missing project ${work.id}`)
      assert.ok(entry.titulo && entry.categoria && entry.resumo, `${lang}: incomplete project ${work.id}`)
      if (work.bastidores) assert.ok(entry.bastidores, `${lang}: missing notes ${work.id}`)
      if (work.repositorios) assert.equal(entry.repositorios.length, work.repositorios.length, `${lang}: repos ${work.id}`)
    }
    for (const id of awardIds) {
      const entry = dict.achievements.items[id]
      assert.ok(entry?.title && entry?.clue && entry?.earned, `${lang}: award ${id}`)
    }
    for (const chapter of memories) {
      const entry = dict.chronicle.chapters[chapter.id]
      assert.ok(entry, `${lang}: chapter ${chapter.id}`)
      assert.equal(entry.moments.length, chapter.moments.length, `${lang}: moments ${chapter.id}`)
      chapter.moments.forEach((moment, m) => {
        const locMoment = entry.moments[m]
        assert.equal(locMoment.story.length, moment.story.length, `${lang}: story ${chapter.id}[${m}]`)
        assert.equal(locMoment.photos.length, moment.photos.length, `${lang}: photos ${chapter.id}[${m}]`)
      })
    }
  }
})

test('language normalization and detection respect query, storage, navigator, and pt fallback', () => {
  assert.equal(normalizeLanguage('en-US'), 'en')
  assert.equal(normalizeLanguage('en_GB'), 'en')
  assert.equal(normalizeLanguage('pt-BR'), 'pt')
  assert.equal(normalizeLanguage('pt'), 'pt')
  assert.equal(normalizeLanguage('fr-FR'), null)

  assert.equal(detectLanguage({ search: '?lang=en', stored: 'pt', navigatorLanguages: ['pt-BR'] }), 'en')
  assert.equal(detectLanguage({ search: '?lang=pt-BR', stored: 'en', navigatorLanguages: ['en-US'] }), 'pt')
  assert.equal(detectLanguage({ search: '', stored: 'en', navigatorLanguages: ['pt-BR'] }), 'en')
  assert.equal(detectLanguage({ search: '', stored: null, navigatorLanguages: ['es-ES', 'en-US'] }), 'en')
  assert.equal(detectLanguage({ search: '', stored: null, navigatorLanguages: ['fr-FR', 'de-DE'] }), 'pt')
})

test('i18next switches cleanly between pt and en with pluralization and survives blocked storage', async t => {
  const saved = new Map()
  const storage = {
    getItem: key => saved.get(key) ?? null,
    setItem: (key, value) => saved.set(key, value),
  }
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: storage })
  t.after(async () => {
    await i18n.changeLanguage('pt')
    if (previous) Object.defineProperty(globalThis, 'localStorage', previous)
    else delete globalThis.localStorage
  })

  await setLanguage('en')
  assert.equal(saved.get(STORAGE_KEY), 'en')
  assert.equal(i18n.t('nav.talkCta'), "Let's talk")
  assert.equal(i18n.t('games.runner.stars', { count: 1 }), '1 star')
  assert.equal(i18n.t('games.runner.stars', { count: 4 }), '4 stars')
  assert.equal(i18n.t('games.memory.moves', { count: 1 }), '1 move')
  assert.equal(i18n.t('games.memory.moves', { count: 7 }), '7 moves')

  storage.setItem = () => { throw new Error('Storage disabled') }
  await setLanguage('pt')
  assert.equal(i18n.t('nav.talkCta'), 'Vamos conversar')
  assert.equal(i18n.t('games.runner.stars', { count: 1 }), '1 estrela')
  assert.equal(i18n.t('games.runner.stars', { count: 4 }), '4 estrelas')
})

import type { Act, PerformancePose } from './mascot3d'
import { clamp, inspectionBlend, locate, mix, smooth, traverse, type Spot, type Stop } from './journeyPath'

type Side = -1 | 1
type Box = { left: number; top: number; width: number; height: number }
const element = (selector: string) => document.querySelector<HTMLElement>(selector)!

// offsetTop ignores the temporary transforms on the covers and letter.
function box(el: HTMLElement): Box {
  let left = 0, top = 0
  for (let p: HTMLElement | null = el; p; p = p.offsetParent as HTMLElement | null) {
    left += p.offsetLeft
    top += p.offsetTop
  }
  return { left, top, width: el.offsetWidth, height: el.offsetHeight }
}

const stages = {
  processo: '.stage-process',
  bastidores: '.comparison',
  historia: '.stage-studio',
  equipe: '.prints',
  guia: '.stage-letter',
  contato: '.letter',
} as const

export function createJourney() {
  const root = document.documentElement
  const events = new AbortController()
  const opts = { signal: events.signal, passive: true }
  const gallery = element('#projetos')
  const workshop = element('#bastidores')
  const draft = element('#draft')
  const sections = Array.from(document.querySelectorAll<HTMLElement>('[data-scene-step]'))
  let stops: Stop[] = []
  let viewport = 0, height = 0, margin = 0
  let compact = false
  const boundaries = new Map<string, number>()
  let chapter = 0, divider = .5, inspect = 0
  let board: Box
  const history = element('#historia')
  let direction = 1
  let project = '', previousProject = ''
  let projectX = 0, projectRow = -1
  let hopFrom = 0, hopStart = -Infinity, previousX = 0
  let lastAct: Act | undefined
  let lastAction = -Infinity
  let origin = -Infinity
  let pin: Stop | undefined
  let cursor = 0
  let initial = true

  // All geometry reads happen on layout changes, never in the scroll loop.
  function measure(landing: Spot, landedAt: number) {
    viewport = root.clientWidth
    height = window.innerHeight
    margin = Math.min(110, box(element('.studio-grid')).left)
    compact = window.innerWidth <= 760
    const maxScroll = Math.max(0, root.scrollHeight - height)
    const center = (b: Box) => b.top + b.height * .5
    const first = Math.max(landedAt + 4, landing.y - height * .44)
    const hold = Math.min(150, height * .17)
    const edge: Side = compact ? 1 : -1
    stops = [{ ...landing, act: 'estudio', at: first, before: 0, after: hold * .66, side: edge }]
    const add = (spot: Stop) => {
      spot.at = Math.max(stops[stops.length - 1].at + 1, spot.at)
      stops.push(spot)
    }
    for (const card of gallery.querySelectorAll<HTMLElement>('[data-project]')) {
      const poster = card.querySelector<HTMLElement>('.poster')
      if (!poster) continue
      const rect = box(poster)
      const width = clamp(rect.width * .38, 100, compact ? 116 : 152)
      const x = rect.left + rect.width * .5
      const last = stops[stops.length - 1]
      const item = { id: card.dataset.project!, center: x }
      if (last.posters && Math.abs(last.y + last.width * .33 - rect.top) < 4) {
        last.posters.push(item)
      } else {
        add({ act: 'projetos', posters: [item], x, y: rect.top - width * .33, width, side: edge,
          at: rect.top - height * .48, before: hold * 1.25, after: hold * .9 })
      }
    }
    for (const section of [gallery, ...sections]) boundaries.set(section.id, box(section).top)

    for (const [name, selector] of Object.entries(stages)) {
      const act = name as keyof typeof stages
      const b = box(element(selector))
      const left = act === 'historia' || act === 'equipe'
      const side = left ? -1 : 1
      const at = center(b) - height * .51
      const base = { act, side: side as Side, at, before: hold * 1.35, after: hold * 1.45 }
      const place = (x: number, y: number, width: number) => ({
        x: b.left + x * b.width, y: b.top + y * b.height, width,
      })
      if (act === 'processo') {
        add({ ...base, ...place(.87, .78, Math.min(211, b.width * .36)) })
      } else if (act === 'bastidores') {
        board = b
        const width = Math.min(129, b.width * .29)
        add({ ...base, ...place(.5, 0, width), y: b.top - width * .26,
          at: b.top - height * .32, after: hold * .72 })
      } else if (act === 'historia') {
        add({ ...base, ...place(.16, .64, Math.min(195, b.width * .33)) })
        if (compact) {
          const list = box(element('.timeline'))
          add({ ...base, ...place(0, 0, 62), x: list.left + 16, y: list.top + 22,
            timeline: true, at: center(list) - height * .45, before: list.height * .46, after: list.height * .42 })
        }
      } else if (act === 'equipe') {
        const width = Math.min(178, b.width * .5, b.left * 1.65)
        add({ ...base, ...place(-.045, .61, width) })
      } else if (act === 'guia') {
        add({ ...base, ...place(.87, .76, Math.min(192, b.width * .38)) })
      } else {
        const width = Math.min(168, b.width * .31)
        add({ ...base, ...place(1, 0, width), x: b.left + b.width - .42 * width, y: b.top + 5,
          at: Math.min(maxScroll, b.top - height * .33), before: hold, after: 0 })
      }
    }
    if (pin) pin = stops.find(s => s.act === pin?.act && s.timeline === pin?.timeline
      && (!s.posters || s.posters.some(p => p.id === project)))
    projectRow = -1
  }

  function react(act: Act, sign = 1) {
    direction = Math.sign(sign) || 1
    lastAction = performance.now()
    lastAct = act
    origin = window.scrollY
    pin = stops.find(s => s.act === act && (!s.posters || s.posters.some(p => p.id === project))
      && s.y - origin > 64 && s.y - origin < height + 16)
  }

  function visitCard(e: Event) {
    const card = (e.target as HTMLElement).closest<HTMLElement>('[data-project]')
    if (!card || card.dataset.project === project) return
    project = card.dataset.project!
    react('projetos')
  }
  // A stationary pointer can enter a new cover merely by scrolling.
  // Only deliberate movement, taps and keyboard focus override the route.
  gallery.addEventListener('pointermove', visitCard, opts)
  gallery.addEventListener('pointerdown', visitCard, opts)
  gallery.addEventListener('focusin', visitCard, opts)
  gallery.addEventListener('pointerleave', () => { project = '' }, opts)
  workshop.addEventListener('input', () => react('bastidores'), opts)
  workshop.addEventListener('click', e => {
    if ((e.target as HTMLElement).closest('.workshop-views')) react('bastidores')
  }, opts)
  for (const event of ['focus', 'blur', 'input']) draft.addEventListener(event, () => react('contato'), opts)

  // Chapter changes also cover keyboard navigation, photo swipes and automatic
  // history updates. An automatic chapter change never takes over the scroll.
  const changes = new MutationObserver(records => {
    for (const { target, oldValue } of records) {
      const section = target as HTMLElement
      const act = section.id as Act
      const diff = Number(section.dataset.sceneStep) - Number(oldValue)
      if (act === 'historia') {
        lastAct = act
        lastAction = performance.now()
        direction = Math.sign(diff) || 1
      } else if (act !== 'bastidores') react(act, diff)
    }
  })
  for (const section of sections) changes.observe(section, {
    attributes: true, attributeFilter: ['data-scene-step'], attributeOldValue: true,
  })
  document.addEventListener('pointerdown', e => {
    const stage = (e.target as HTMLElement).closest<HTMLElement>('.turntable, .comparison, .photo-print, .guide-steps button, .timeline button, .address button')
    const owner = stage?.closest<HTMLElement>('[data-scene-step]')
    if (owner) react(owner.id as Act)
  }, opts)
  root.classList.add('journey-live')

  function sample(scroll: number, now: number, dt: number) {
    const snap = initial || Math.abs(scroll - cursor) > height * .8
    const ease = snap ? 1 : 1 - Math.exp(-dt * 16)
    const follow = pin ? 1 - smooth((Math.abs(scroll - origin) - 24) / 135) : 0
    if (!follow) pin = undefined
    cursor = mix(cursor, mix(scroll, pin?.at ?? scroll, follow), ease)
    initial = false
    const { from, to, phase, start, finish } = locate(stops, cursor)
    const current = phase < .5 ? from : to
    const weight = 1 - smooth(Math.min(phase, 1 - phase) * 2)
    const act = current.act === 'estudio' ? 'projetos' : current.act
    const elapsed = now - lastAction
    const reaction = lastAct === act ? clamp(1 - elapsed / 750) : 0
    const pulse = Math.sin(Math.PI * (1 - reaction ** 2))
    let progress = clamp(.5 + (cursor - current.at) / (height * .65))
    chapter = mix(chapter, Number(history.dataset.sceneStep), ease)
    if (workshop.dataset.sceneStep !== '-1') divider = mix(divider, Number(workshop.dataset.sceneStep) / 100, ease)
    inspect = mix(inspect, Number(workshop.dataset.sceneStep === '-1'), ease)
    const writing = document.activeElement === draft
    let lookX = -1, lookY = -.4, sign = direction
    let jump = 0

    function target(s: Stop): Stop {
      let { x, y, width } = s
      switch (s.act) {
        case 'estudio': return s
        case 'projetos': {
          const posters = s.posters!
          const auto = Math.round(clamp(.5 + (cursor - s.at) / Math.min(315, height * .38)) * (posters.length - 1))
          const chosen = posters.find(p => p.id === project) ?? posters[auto]
          if (current === s) {
            if (projectRow !== s.at || snap) {
              projectX = chosen.center
              hopStart = -Infinity
            } else if (chosen.id !== previousProject) {
              hopFrom = projectX
              hopStart = now
              reactProject(now, chosen.center - projectX)
            }
            previousProject = chosen.id
            projectRow = s.at
            const leap = clamp((now - hopStart) / 480)
            jump = Math.sin(leap * Math.PI)
            projectX = mix(hopFrom, chosen.center, smooth(leap))
            x = projectX
            lookX = clamp((chosen.center - projectX) / 65, -1, 1)
            lookY = .85
            y -= jump * 15
          } else x = chosen.center
          break
        }
        case 'processo':
          x -= width * .085 * Math.sin(progress * Math.PI)
          y += width * (.1 * Math.cos(progress * Math.PI) - .09 * pulse)
          break
        case 'bastidores': {
          const slide = clamp(divider, .09, .91)
          x += (slide - .5) * (board.width - 20) * (1 - inspect)
          if (current === s) {
            lookX = sign = clamp((.5 - slide) * 10, -1, 1)
            lookY = 1
          }
          break
        }
        case 'historia':
          if (current === s) {
            lookX = 1
            progress = clamp(chapter / 2)
            if (s.timeline) y += timelineOffset(progress)
            else y -= width * (.24 * progress + .13 * pulse)
          }
          break
        case 'equipe':
          if (current === s) { lookX = 1; lookY = -.24 }
          y += width * ((progress - .5) * .34 - pulse * .11)
          break
        case 'guia':
          y -= width * (.16 * pulse + .1 * Math.sin(progress * Math.PI))
          break
        case 'contato':
          if (current === s) { lookY = writing ? 1 : .4; lookX = writing ? -.82 : -.25 }
          break
      }
      return { ...s, x, y, width }
    }

    const a = target(from)
    const b = from === to ? a : target(to)
    const cross = boundaries.get(to.act) ?? to.y
    const line = height * .54
    const crossingPhase = clamp((cross - start - line) / Math.max(1, finish - start), .39, .61)
    const spot = traverse(a, b, phase, viewport, margin, cross, cursor + line, crossingPhase, compact)
    if (inspect > .001) spot.width *= 1 - inspect * inspectionBlend(board.top - scroll, board.height, height)
    const lateral = snap ? 0 : (spot.x - previousX) / Math.max(1, dt * 840)
    previousX = spot.x
    const travel = Math.sin(Math.PI * phase)
    const cue: PerformancePose = {
      act, weight: current.act === 'estudio' ? 0 : weight,
      leg: to.act === 'estudio' ? 'projetos' : to.act,
      progress, reaction, direction: sign, travel, writing, lateral, jump,
      phase: from === to && to.act === 'contato' ? 1 : phase,
    }
    const gaze = current.act === 'estudio' ? 0 : weight
    return { spot, cue, x: mix(-.78, lookX, gaze), y: mix(-.45, lookY, gaze) }
  }

  function reactProject(now: number, dx: number) {
    lastAct = 'projetos'
    lastAction = now
    direction = Math.sign(dx) || 1
  }
  function timelineOffset(progress: number) {
    const i = progress * 2
    return mix(chapterOffsets[Math.floor(i)], chapterOffsets[Math.ceil(i)], i % 1)
  }
  let chapterOffsets = [0, 0, 0]
  function resize(landing: Spot, landedAt: number) {
    measure(landing, landedAt)
    const items = document.querySelectorAll<HTMLElement>('.timeline li')
    chapterOffsets = Array.from(items, li => li.offsetTop - items[0].offsetTop)
  }
  return {
    resize, sample,
    reacting: (now: number) => now - lastAction < 800,
    dispose() {
      changes.disconnect()
      events.abort()
      root.classList.remove('journey-live')
    },
  }
}

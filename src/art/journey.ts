import type { Act, PerformancePose } from './mascot3d'
import { advance, clamp, glide, inspectionBlend, locate, mix, smooth, travelSpeed, traverse, type Spot, type Stop } from './journeyPath.ts'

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
  let project = ''
  let slide: { id: string; row: Stop; from: number; to: number; start: number; duration: number } | undefined
  let previous: Spot | undefined
  let lastAct: Act | undefined
  let lastAction = -Infinity
  let origin = -Infinity
  let pin: Stop | undefined
  let cursor = 0
  let studioEnd = 0
  let moving = false
  let reentry = -Infinity

  // All geometry reads happen on layout changes, never in the scroll loop.
  function measure(landing: Spot, landedAt: number) {
    viewport = root.clientWidth
    height = window.innerHeight
    margin = box(element('.studio-grid')).left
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
    studioEnd = locate(stops, first).start
    if (pin) pin = stops.find(s => s.act === pin?.act && s.timeline === pin?.timeline
      && (!s.posters || s.posters.some(p => p.id === project)))
    if (slide) {
      const id = slide.id
      const row = stops.find(s => s.posters?.some(p => p.id === id))
      const target = row?.posters?.find(p => p.id === id)
      if (row && target && target.center === slide.to) slide.row = row
      else slide = undefined
    }
  }

  function react(act: Act, sign = 1) {
    direction = Math.sign(sign) || 1
    lastAction = performance.now()
    lastAct = act
    origin = window.scrollY
    pin = stops.find(s => s.act === act && (!s.posters || s.posters.some(p => p.id === project))
      && s.y - origin > 64 && s.y - origin < height + 16)
  }

  function coverX(row: Stop, cursor: number, now: number) {
    if (slide?.row === row) return mix(slide.from, slide.to, glide((now - slide.start) / slide.duration))
    const covers = row.posters!
    const scan = glide((cursor - row.at + row.before) / (row.before + row.after))
    return mix(covers[0].center, covers[covers.length - 1].center, scan)
  }

  function visitCard(e: Event) {
    const card = (e.target as HTMLElement).closest<HTMLElement>('[data-project]')
    if (!card || card.dataset.project === project) return
    project = card.dataset.project!
    react('projetos')
    const row = stops.find(s => s.posters?.some(p => p.id === project))
    if (!row || row.posters!.length < 2) return
    const to = row.posters!.find(p => p.id === project)!.center
    const from = coverX(row, cursor, lastAction)
    const distance = to - from
    direction = Math.sign(distance) || 1
    // A longer move takes longer, even if the pointer skips the middle card.
    slide = { id: project, row, from, to, start: lastAction,
      duration: Math.max(320, 1250 * Math.abs(distance) / travelSpeed(row.width)) }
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

  function poseAt(cursor: number, now: number) {
    const { from, to, phase, start, finish } = locate(stops, cursor)
    const current = phase < .5 ? from : to
    const weight = 1 - smooth(Math.min(phase, 1 - phase) * 2)
    const act = current.act === 'estudio' ? 'projetos' : current.act
    const elapsed = now - lastAction
    const reaction = lastAct === act ? clamp(1 - elapsed / 750) : 0
    const pulse = Math.sin(Math.PI * (1 - reaction ** 2))
    let progress = clamp(.5 + (cursor - current.at) / (height * .65))
    const writing = document.activeElement === draft
    let lookX = -1, lookY = -.4, sign = direction
    let jump = 0

    function target(s: Stop): Stop {
      let { x, y, width } = s
      const local = clamp(.5 + (cursor - s.at) / (height * .65))
      switch (s.act) {
        case 'estudio': return { ...s }
        case 'projetos': {
          x = coverX(s, cursor, now)
          if (current === s) {
            lookX = 0
            lookY = .85
            if (slide?.row === s) {
              const leap = clamp((now - slide.start) / slide.duration)
              jump = Math.sin(leap * Math.PI)
              y -= jump * 8
              lookX = clamp((slide.to - x) / 95, -1, 1)
            }
          }
          break
        }
        case 'processo':
          x -= width * .085 * Math.sin(local * Math.PI)
          y += width * (.1 * Math.cos(local * Math.PI) - .09 * pulse)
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
        case 'historia': {
          const page = clamp(chapter / Math.max(1, chapterOffsets.length - 1))
          if (current === s) {
            lookX = 1
            progress = page
          }
          if (s.timeline) y += timelineOffset(page)
          else y -= width * (.24 * page + .13 * pulse)
          break
        }
        case 'equipe':
          if (current === s) { lookX = 1; lookY = -.24 }
          y += width * ((local - .5) * .34 - pulse * .11)
          break
        case 'guia':
          y -= width * (.16 * pulse + .1 * Math.sin(local * Math.PI))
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
    const crossingPhase = (cross - start - line) / Math.max(1, finish - start)
    const spot = traverse(a, b, phase, viewport, margin, cross, cursor + line, crossingPhase, compact)
    const travel = Math.sin(Math.PI * phase)
    const cue: PerformancePose = {
      act, weight: current.act === 'estudio' ? 0 : weight,
      leg: to.act === 'estudio' ? 'projetos' : to.act,
      progress, reaction, direction: sign, travel, writing, lateral: 0, jump,
      phase: from === to && to.act === 'contato' ? 1 : phase,
    }
    const gaze = current.act === 'estudio' ? 0 : weight
    return { spot, cue, x: mix(-.78, lookX, gaze), y: mix(-.45, lookY, gaze) }
  }

  function sample(scroll: number, now: number, dt: number) {
    // A fast fling or anchor link can skip several sections. Rejoin the
    // reader only once the old position has completely left the screen.
    const outside = previous && (previous.y + previous.width * .6 < scroll || previous.y - previous.width * .6 > scroll + height)
    const reset = !previous || (outside && Math.abs(scroll - cursor) > height * .32)
    if (reset && previous) reentry = now
    const ease = reset ? 1 : 1 - Math.exp(-dt * 10)
    const follow = pin ? 1 - smooth((Math.abs(scroll - origin) - 24) / 135) : 0
    if (!follow) pin = undefined
    const goal = mix(scroll, pin?.at ?? scroll, follow)
    const chapterStep = compact && !reset ? dt * travelSpeed(62) / chapterGap : Infinity
    chapter += clamp((Number(history.dataset.sceneStep) - chapter) * ease, -chapterStep, chapterStep)
    if (workshop.dataset.sceneStep !== '-1') {
      const delta = Number(workshop.dataset.sceneStep) / 100 - divider
      const limit = reset ? 1 : dt * travelSpeed(Math.min(129, board.width * .29)) / Math.max(1, board.width)
      divider += clamp(delta * ease, -limit, limit)
    }
    inspect = mix(inspect, Number(workshop.dataset.sceneStep === '-1'), ease)
    if (reset || Math.abs(goal - cursor) < .01) cursor = goal
    else {
      const step = clamp((goal - cursor) * ease, -dt * 1800, dt * 1800)
      cursor = advance(cursor, cursor + step, dt, at => poseAt(at, now).spot, previous)
    }
    const frame = poseAt(cursor, now)
    const { spot, cue } = frame
    if (previous && !reset) cue.lateral = clamp((spot.x - previous.x) / Math.max(1, dt * travelSpeed(spot.width)), -1, 1)
    previous = { ...spot }
    if (slide && Math.abs(slide.row.y - scroll - height * .5) > height + slide.row.width) slide = undefined
    if (now - reentry >= 260 || spot.y - spot.width * .6 > scroll + height) reentry = -Infinity
    spot.width *= smooth((now - reentry) / 260)
    if (inspect > .001) spot.width *= 1 - inspect * inspectionBlend(board.top - scroll, board.height, height)
    moving = !atStudio() && (Math.abs(cursor - goal) > 1 || reentry > -Infinity || !!(slide && now < slide.start + slide.duration))
    return frame
  }
  // Let the return trip finish at the same speed as the outbound leg before
  // the hero takes over the camera again, including on a keyboard jump home.
  function atStudio() {
    return !previous || (cursor <= studioEnd && reentry === -Infinity)
  }
  function timelineOffset(progress: number) {
    if (!chapterOffsets.length) return 0
    const i = progress * (chapterOffsets.length - 1)
    return mix(chapterOffsets[Math.floor(i)], chapterOffsets[Math.ceil(i)], i % 1)
  }
  let chapterOffsets: number[] = []
  let chapterGap = 1
  function resize(landing: Spot, landedAt: number) {
    measure(landing, landedAt)
    const items = document.querySelectorAll<HTMLElement>('.timeline li')
    chapterOffsets = Array.from(items, li => li.offsetTop - items[0].offsetTop)
    chapterGap = Math.max(1, ...chapterOffsets.map((y, i) => y - (chapterOffsets[i - 1] ?? 0)))
  }
  return {
    resize, sample, atStudio,
    reacting: (now: number) => moving || now - lastAction < 800,
    dispose() {
      changes.disconnect()
      events.abort()
      root.classList.remove('journey-live')
    },
  }
}

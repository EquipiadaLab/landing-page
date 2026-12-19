import { pigment } from './palette.ts'
import {
  AmbientLight, DirectionalLight, Mesh, OrthographicCamera, Scene, Texture, WebGLRenderer,
  type BufferGeometry, type Material,
} from 'three'
import { bandBeat } from '../rockstar/band.ts'
import { pixelFinish } from './psx.ts'
import { framing, makePerformer, type Act } from './scenePoses.ts'

export type Direction = { act: Act; index?: number; writing?: boolean; look?: { get(): number } }
interface Slot {
  canvas: HTMLCanvasElement
  ctx: CanvasRenderingContext2D
  state: () => Direction
  reduced: boolean
  visible: boolean
  dirty: boolean
  elapsed: number
  age: number
  index: number
  cover: number
}

// One small offscreen WebGL surface and rig for the entire page. Only visible
// scenes are drawn, copied into their own layout slot in the same frame.
function createDirector() {
  const canvas = document.createElement('canvas')
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, powerPreference: 'low-power' })
  if (!gl) return null
  const renderer = new WebGLRenderer({ canvas, context: gl, alpha: true })
  renderer.setSize(190, 190, false)
  const scene = new Scene()
  const actor = makePerformer()
  const lens = new OrthographicCamera(-250, 250, 250, -250, 1, 1600)
  lens.position.z = 900
  const light = new DirectionalLight(0xfff9ee, 2.66)
  light.position.set(-4, 6, 5)
  const rim = new DirectionalLight(pigment.rim, 2.15)
  rim.position.set(4, 3, -3)
  scene.add(actor.group, light, rim, new AmbientLight(0xfffdf8, 1.72))
  const materials = new Set<Material>()
  const shapes = new Set<BufferGeometry>()
  actor.group.traverse(part => {
    if (!(part instanceof Mesh)) return
    shapes.add(part.geometry)
    for (const material of [part.material].flat()) materials.add(material)
  })
  materials.forEach(pixelFinish)
  const slots = new Set<Slot>()
  let frame = 0, previous = 0, lost = false

  function draw(now: number) {
    frame = 0
    if (lost || document.hidden || document.querySelector('dialog[open]')) return
    const dt = Math.min(.055, (now - previous) / 1000)
    previous = now
    const rock = document.documentElement.hasAttribute('data-rockstar')
    rim.color.setHex(rock ? 0xff58ec : pigment.rim)
    let animate = false
    for (const slot of slots) {
      if (!slot.visible || (slot.reduced && !slot.dirty)) continue
      const { act, index = 0, writing, look } = slot.state()
      const { half, center, height } = framing[act]
      if (slot.index !== index) {
        slot.age = 0
        slot.index = index
      }
      const moving = !slot.reduced
      animate ||= moving
      if (moving) {
        slot.elapsed += dt
        slot.age += dt
      }
      slot.cover += (Number(!!writing) - slot.cover) * (moving ? 1 - Math.exp(-10 * dt) : 1)
      actor.pose({ act, time: slot.elapsed, age: moving ? slot.age : 3, rock,
        beat: moving ? bandBeat(slot.elapsed) : 0, index, gaze: look?.get() ?? 0, cover: slot.cover })
      lens.left = -half
      lens.right = half
      lens.top = half * height / 190
      lens.bottom = -lens.top
      lens.position.y = center
      lens.updateProjectionMatrix()
      renderer.setViewport(0, 190 - height, 190, height)
      renderer.render(scene, lens)
      const { ctx } = slot
      ctx.clearRect(0, 0, 190, height)
      ctx.drawImage(canvas, 0, 0)
      slot.dirty = false
      if (!slot.canvas.dataset.ready) slot.canvas.dataset.ready = 'true'
    }
    if (animate) frame = requestAnimationFrame(draw)
  }
  function schedule() {
    if (!frame && !lost && !document.hidden && slots.size) frame = requestAnimationFrame(draw)
  }
  function refresh() {
    for (const slot of slots) slot.dirty = true
    schedule()
  }
  const visibility = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const slot = [...slots].find(item => item.canvas === entry.target)
      if (!slot) continue
      slot.visible = entry.isIntersecting
      if (!slot.visible) slot.age = 0
    }
    schedule()
  })
  const observer = new MutationObserver(refresh)
  observer.observe(document.documentElement, { attributeFilter: ['data-rockstar'] })
  observer.observe(document.body, { childList: true })
  const root = document.getElementById('root')
  if (root) observer.observe(root, { childList: true })
  document.addEventListener('visibilitychange', schedule)
  canvas.addEventListener('webglcontextlost', event => {
    event.preventDefault()
    lost = true
    for (const slot of slots) delete slot.canvas.dataset.ready
  })
  canvas.addEventListener('webglcontextrestored', () => {
    lost = false
    refresh()
  })

  function dispose() {
    visibility.disconnect()
    observer.disconnect()
    cancelAnimationFrame(frame)
    document.removeEventListener('visibilitychange', schedule)
    materials.forEach(m => {
      if ('map' in m && m.map instanceof Texture) m.map.dispose()
      m.dispose()
    })
    shapes.forEach(g => g.dispose())
    renderer.dispose()
  }
  return {
    attach(surface: HTMLCanvasElement, state: () => Direction, reduced: boolean) {
      const ctx = surface.getContext('2d')
      if (!ctx) return
      surface.width = 190
      surface.height = framing[state().act].height
      const slot: Slot = { canvas: surface, ctx, state, reduced, visible: false, dirty: true, elapsed: 0, age: 0, index: -1, cover: 0 }
      slots.add(slot)
      visibility.observe(surface)
      return {
        update() {
          slot.dirty = true
          schedule()
        },
        remove() {
          visibility.unobserve(surface)
          slots.delete(slot)
          delete surface.dataset.ready
          if (!slots.size) { dispose(); director = undefined }
        },
      }
    },
  }
}

let director: ReturnType<typeof createDirector> | undefined
export function attachActor(canvas: HTMLCanvasElement, state: () => Direction, reduced: boolean) {
  if (director === undefined) director = createDirector()
  return director?.attach(canvas, state, reduced)
}

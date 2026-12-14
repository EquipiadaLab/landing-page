import {
  AmbientLight, Box3, DirectionalLight, Group, Mesh, OrthographicCamera,
  Scene, Texture, Vector3, WebGLRenderer, type Material, type BufferGeometry,
} from 'three'

export type SceneName = 'studio' | 'process' | 'letter'
export interface Exhibit {
  group: Group
  update?: (seconds: number, chapter: number, scroll: number) => void
  dispose?: () => void
}

const tau = 2 * Math.PI

// Preserve the studio palette, but give each surface a 15-bit, ordered-dither finish.
function print(material: Material) {
  material.onBeforeCompile = shader => {
    shader.fragmentShader = shader.fragmentShader.replace('#include <dithering_fragment>', `
      vec2 p = mod(floor(gl_FragCoord.xy), 2.0);
      float dither = (p.x * 2.0 + p.y * 3.0 - 4.0 * p.x * p.y - 1.5) * 0.23;
      gl_FragColor.rgb = floor(clamp(gl_FragColor.rgb, 0., 1.) * 31. + 0.5 + dither) / 31.;
    `)
  }
}

// Measure the actual silhouette after projection, rather than the corners of a padded cube.
function frame(model: Group, camera: OrthographicCamera) {
  camera.updateMatrixWorld()
  model.updateMatrixWorld()
  const point = new Vector3()
  const bounds = new Box3()
  model.traverse(part => {
    if (!(part instanceof Mesh)) return
    const pos = part.geometry.attributes.position
    if (!pos) return
    for (let i = 0; i < pos.count; i++) {
      point.fromBufferAttribute(pos, i).applyMatrix4(part.matrixWorld).applyMatrix4(camera.matrixWorldInverse)
      bounds.expandByPoint(point)
    }
  })
  const center = bounds.getCenter(new Vector3()).applyMatrix4(camera.matrixWorld)
  model.position.sub(center)
  return bounds.getSize(new Vector3())
}

export async function createStage(canvas: HTMLCanvasElement, kind: SceneName, reduced: boolean, signal: AbortSignal) {
  const desk = kind === 'studio'
  const create = desk ? (await import('./studioScene')).makeStudio
    : kind === 'letter' ? (await import('./envelope')).makeEnvelope
    : (await import('./processModels')).makeObject
  if (signal.aborted) return
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, powerPreference: 'low-power' })
  if (!gl) return
  const renderer = new WebGLRenderer({ canvas, context: gl, alpha: true, antialias: false })
  const scene = new Scene()
  const pivot = new Group()
  const camera = new OrthographicCamera(-1, 1, 1, -1, .01, 100)
  const eye = desk ? new Vector3(4, 4.2, 10) : new Vector3(3.4, 1.6, 10)
  camera.position.copy(eye).multiplyScalar(2)
  camera.lookAt(0, 0, 0)
  const key = new DirectionalLight(0xfff8f2, 2.28)
  key.position.set(-4, 6, 5)
  const rim = new DirectionalLight(0xffb1a0, 1.86)
  rim.position.set(4, 2, -3)
  scene.add(pivot, key, rim, new AmbientLight(0xfffbf4, 1.52))
  const geometry = new Set<BufferGeometry>()
  const materials = new Set<Material>()
  const models = new Map<number, Exhibit & { size: Vector3 }>()
  const rest = desk ? 0 : .16

  function build(index: number) {
    const model: Exhibit = create(index)
    model.group.traverse(object => {
      if (!(object instanceof Mesh)) return
      geometry.add(object.geometry)
      for (const mat of [object.material].flat()) {
        if (materials.has(mat)) continue
        materials.add(mat)
        print(mat)
      }
    })
    model.group.rotation.z = rest
    const size = frame(model.group, camera)
    const item = { ...model, size }
    models.set(index, item)
    return item
  }

  let current: ReturnType<typeof build>
  let chapter = -1
  let spin = 0
  let targetSpin = 0
  let progress = .5
  let scroll = .5
  let intro = 0
  let last = 0
  let elapsed = 0
  let active = false
  let id = 0

  function draw() {
    if (!current || signal.aborted) return
    const yaw = desk ? (.5 - chapter) * -.19 : 0
    const tilt = reduced ? 0 : Math.sin(elapsed * 1.22)
    pivot.rotation.set(
      (scroll - .5) * (desk ? .14 : .32) + tilt * .035,
      spin + (scroll - .5) * (desk ? .47 : .87) + tilt * .087 - intro * .65,
      tilt * .024,
      'YXZ',
    )
    // Shift the studio's framing with the story. Dragging always takes precedence.
    if (desk) pivot.rotation.y += yaw
    pivot.scale.setScalar(1 - intro * .22)
    pivot.position.y = (desk ? 0 : tilt * .075) - intro * .26
    current.update?.(elapsed, chapter, scroll)
    renderer.render(scene, camera)
  }

  function loop(now: number) {
    id = requestAnimationFrame(loop)
    const dt = Math.min(.06, (now - last) / 1000)
    if (dt < 1 / 48) return
    last = now
    elapsed += dt
    const ease = 1 - Math.exp(-dt * 13)
    scroll += (progress - scroll) * ease
    spin += (targetSpin - spin) * ease
    intro *= Math.exp(-dt * 7)
    draw()
  }
  function fit() {
    if (!current) return
    const w = canvas.clientWidth
    const h = canvas.clientHeight
    if (!w || !h) return
    const aspect = w / h
    const height = Math.max(current.size.y, current.size.x / aspect) * (desk ? 1.18 : 1.25)
    camera.top = height / 2
    camera.bottom = -camera.top
    camera.right = camera.top * aspect
    camera.left = -camera.right
    camera.updateProjectionMatrix()
    const resolution = Math.min(w, desk ? 432 : 354)
    renderer.setSize(Math.round(resolution), Math.round(resolution / aspect), false)
    draw()
  }
  function run() {
    cancelAnimationFrame(id)
    if (active && !document.hidden && !signal.aborted) {
      draw()
      if (!reduced) id = requestAnimationFrame(loop)
    }
  }
  const resize = new ResizeObserver(fit)
  const visible = new IntersectionObserver(([entry]) => {
    active = entry.isIntersecting
    run()
  })
  visible.observe(canvas)
  resize.observe(canvas)
  document.addEventListener('visibilitychange', run)
  signal.addEventListener('abort', () => {
    visible.disconnect()
    resize.disconnect()
    cancelAnimationFrame(id)
    document.removeEventListener('visibilitychange', run)
    models.forEach(item => item.dispose?.())
    geometry.forEach(g => g.dispose())
    const textures = new Set<Texture>()
    materials.forEach(material => {
      for (const value of Object.values(material)) if (value instanceof Texture) textures.add(value)
      material.dispose()
    })
    textures.forEach(tex => tex.dispose())
    renderer.dispose()
  }, { once: true })

  return {
    setIndex(next: number) {
      if (chapter === next) return
      const key = kind === 'process' ? next : 0
      const previous = chapter
      chapter = next
      if (kind === 'process' || !current) {
        pivot.clear()
        current = models.get(key) ?? build(key)
        pivot.add(current.group)
        spin = targetSpin = 0
        intro = reduced || previous === -1 ? 0 : 1
        fit()
      } else {
        if (!reduced) spin += (previous - next) * .19
        draw()
      }
    },
    setProgress(value: number) { if (!reduced) progress = value },
    turn(delta: number) {
      targetSpin += delta * tau
      if (reduced) { spin = targetSpin; draw() }
    },
    reset() {
      targetSpin = Math.round(spin / tau) * tau
      if (reduced) { spin = targetSpin; draw() }
    },
  }
}

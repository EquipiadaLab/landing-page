import { brand, pigment } from './palette.ts'
import {
    AmbientLight, BoxGeometry, CanvasTexture, CylinderGeometry, DirectionalLight,
    ExtrudeGeometry, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial,
    NearestFilter, NearestMipmapLinearFilter, PerspectiveCamera, PlaneGeometry, Scene,
    Shape, SRGBColorSpace, Vector2, WebGLRenderer, type BufferGeometry, type Material,
} from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import type { ScreenScene } from './HandheldView'
import { pixelFinish } from './psx'
import { logo } from './sticker'

type Outline = [number, number][]
const { primary, white: paper, black: ink } = brand

function drawScreen(ctx: CanvasRenderingContext2D, scene: ScreenScene) {
  ctx.fillStyle = paper
  ctx.fillRect(0, 0, 600, 430)
  ctx.fillStyle = ink
  ctx.fill(new Path2D(scene.art), 'evenodd')
  ctx.textAlign = 'center'
  ctx.font = 'bold 51px monospace'
  ctx.fillText(scene.title, 300, 370)
  ctx.fillStyle = '#10101018'
  for (let y = 0; y < 430; y += 12) ctx.fillRect(0, y, 600, 3)
}

function cut(points: Outline, thickness: number, bevel: number) {
  const core = thickness - 2 * bevel
  const shape = new Shape(points.map(([x, y]) => new Vector2(x, y)))
  return new ExtrudeGeometry(shape, {
    depth: core, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 1,
    bevelEnabled: bevel > 0, curveSegments: 1,
  }).translate(0, 0, -core / 2)
}

function corners(w: number, h: number, bevel: number, bottom = bevel): Outline {
  const x = w / 2
  const y = h / 2
  return [
    [-x, y - bevel], [-x + bevel, y], [x - bevel, y], [x, y - bevel],
    [x, -y + bottom], [x - bottom, -y], [-x + bevel, -y], [-x, -y + bevel],
  ]
}

export function buildHandheld(canvas: HTMLCanvasElement, reduced: boolean) {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, powerPreference: 'low-power' })
  if (!gl) return null
  const renderer = new WebGLRenderer({ canvas, context: gl, alpha: true, antialias: false })
  const scene = new Scene()
  const camera = new PerspectiveCamera(30, 1, .1, 35)
  camera.position.z = 13.55
  const body = new Group()
  scene.add(body)
  const directional = new DirectionalLight(pigment.white, 2.38)
  directional.position.set(-4, 6, 5)
  const edge = new DirectionalLight(pigment.rim, 2.04)
  edge.position.set(4, 1, -3)
  scene.add(directional, edge, new AmbientLight(0xffffff, 1.5))

  const materials = new Set<Material>()
  const shapes = new Set<BufferGeometry>()
  const textures = new Set<CanvasTexture>()
  const plastic = (color: string) => new MeshStandardMaterial({ color, flatShading: true, roughness: .71 })
  const black = plastic('#161518')
  const shell = plastic(brand.gray)
  const ivory = plastic(paper)
  const casing = plastic(primary)
  const dark = plastic(brand.primaryDark)
  const shadow = plastic('#43178A')
  const staticParts = new Map<Material, BufferGeometry[]>()

  // Batch the housing, sockets and controls by finish. Only the screen actor
  // and key caps need their own transform at playback time.
  function mount(geometry: BufferGeometry, material: Material, x = 0, y = 0, z = 0) {
    if (!materials.has(material)) pixelFinish(material)
    materials.add(material)
    shapes.add(geometry)
    const mesh = new Mesh(geometry, material)
    mesh.position.set(x, y, z)
    body.add(mesh)
    return mesh
  }
  function fixed(geo: BufferGeometry, finish: Material, x: number, y: number, z: number, turn = 0) {
    const pieces = staticParts.get(finish) ?? []
    const data = geo.index ? geo.toNonIndexed() : geo
    pieces.push(data.rotateZ(turn).translate(x, y, z))
    staticParts.set(finish, pieces)
  }
  function box(w: number, h: number, d: number, finish: Material, x: number, y: number, z: number, turn = 0) {
    fixed(new BoxGeometry(w, h, d), finish, x, y, z, turn)
  }
  function disc(r: number, d: number, finish: Material, x: number, y: number, z: number) {
    fixed(new CylinderGeometry(r, r, d, 12).rotateX(Math.PI / 2), finish, x, y, z)
  }
  function print(w: number, h: number, draw?: (c: CanvasRenderingContext2D) => void) {
    const sheet = document.createElement('canvas')
    sheet.width = w
    sheet.height = h
    const ctx = sheet.getContext('2d')!
    draw?.(ctx)
    const map = new CanvasTexture(sheet)
    map.colorSpace = SRGBColorSpace
    map.magFilter = NearestFilter
    map.minFilter = NearestMipmapLinearFilter
    textures.add(map)
    return { ctx, map, finish: new MeshBasicMaterial({ map, alphaTest: .45 }) }
  }

  // An asymmetric moulded case with a separate seam, top switch and side wheel.
  fixed(cut(corners(3.53, 5.28, .19, .5), .61, .134), dark, 0, 0, -.253)
  fixed(cut(corners(3.645, 5.39, .22, .534), .163, .07), black, 0, 0, .085)
  fixed(cut(corners(3.54, 5.29, .19, .5), .536, .128), casing, 0, 0, .396)
  box(.77, .119, .45, black, -.932, 2.754, .041)
  box(.38, .145, .33, shell, -1.023, 2.81, .037)
  for (const x of [-1.14, -1.03, -.92]) box(.046, .047, .287, black, x, 2.886, .035)
  box(.138, .663, .44, black, -1.886, 1.41, .137)
  for (let i = 0; i < 6; i++) box(.07, .046, .414, shell, -1.933, 1.15 + i * .105, .137)
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) box(.061, .055, .421, dark, side * 1.89, -.932 + i * .106, .337)
    box(.64, .032, .019, dark, side * 1.245, 2.501, .67)
  }

  // Carbon faceplate, a recessed LCD and a two-colour screen-printed signature.
  fixed(cut(corners(3.39, 2.974, .102, .287), .062, .016), shadow, 0, .899, .674)
  fixed(cut(corners(3.253, 2.825, .087, .252), .155, .064), black, 0, .938, .727)
  fixed(cut(corners(2.988, 2.18, .061), .036, .01), shell, 0, .974, .806)
  const lcd = print(600, 430)
  mount(new PlaneGeometry(2.84, 2.04), lcd.finish, 0, .97, .831)
  const mask = print(96, 96, c => {
    c.fillStyle = paper
    c.beginPath()
    c.roundRect(0, 0, 96, 96, 18)
    c.fill()
    logo(c, 3, 3, 90)
  })
  const actor = mount(new PlaneGeometry(1, 1), mask.finish, 0, .97, .836)
  const label = print(294, 27, c => {
    c.textAlign = 'center'
    c.fillStyle = paper
    c.font = '24px "Lilita One", sans-serif'
    c.fillText('EQUIPIADA', 147, 22)
    c.fillStyle = primary
    c.fillRect(10, 7, 12, 12)
    c.fillRect(34, 11, 43, 4)
    c.fillRect(216, 11, 28, 4)
    for (let i = 0; i < 4; i++) c.fillRect(252 + i * 8, 5 + i % 2 * 8, 8, 8)
  })
  mount(new PlaneGeometry(2.936, .27), label.finish, 0, -.271, .81)
  box(1.86, .037, .022, shell, 0, 2.174, .81)

  // The D-pad is one bevelled piece, with a recessed collar and arrow inlays.
  const px = -.98
  const py = -1.357
  disc(.722, .022, dark, px, py, .669)
  disc(.639, .042, shadow, px, py, .693)
  const pad: Outline = [
    [-.167, .543], [.167, .543], [.167, .167], [.543, .167], [.543, -.167], [.167, -.167],
    [.167, -.543], [-.167, -.543], [-.167, -.167], [-.543, -.167], [-.543, .167], [-.167, .167],
  ]
  fixed(cut(pad, .224, .044), black, px, py, .81)
  disc(.135, .024, shell, px, py, .923)
  for (let i = 0; i < 4; i++) {
    fixed(cut([[-.085, .345], [.085, .345], [0, .448]], .018, 0), shell, px, py, .924, i * Math.PI / 2)
  }
  const keys = [[.594, -1.531], [1.301, -1.161]].map(([x, y]) => {
    disc(.383, .026, dark, x, y, .671)
    disc(.333, .139, black, x, y, .733)
    const cap = new CylinderGeometry(.25, .302, .154, 12).rotateX(Math.PI / 2)
    return mount(cap, ivory, x, y, .858)
  })
  for (const x of [-.36, .225]) {
    fixed(cut(corners(.493, .171, .06), .034, .012), dark, x, -2.159, .68, .263)
    fixed(cut(corners(.39, .102, .031), .105, .02), black, x, -2.136, .723, .263)
  }
  for (let i = 0; i < 5; i++) {
    const x = .807 + i * .145
    const y = -2.261 + i * .057
    box(.086, .406, .019, dark, x, y, .666, .35)
    box(.061, .35, .024, black, x, y + .016, .673, .35)
  }
  for (const [finish, pieces] of staticParts) mount(mergeGeometries(pieces), finish)
  staticParts.clear()

  let targetX = 0
  let targetY = 0
  let frame = 0
  let last = 0
  let chapter: ScreenScene | undefined
  let active = false
  let bump = 0

  function setProgress(t: number) {
    if (!chapter) return
    const progress = reduced ? .5 : Math.max(0, Math.min(1, t))
    const { x, y, angle } = chapter.pose(progress)
    actor.position.x = (x - 300) * 2.84 / 600
    actor.position.y = .97 + (215 - y) * 2.04 / 430
    actor.rotation.z = -angle * Math.PI / 180
    body.scale.setScalar(.879 + .121 * Math.sin(Math.PI * progress))
  }

  function render() { renderer.render(scene, camera) }
  function animate(now: number) {
    frame = requestAnimationFrame(animate)
    const dt = Math.min(.06, (now - last) * .001)
    if (dt < 1 / 48) return
    last = now
    const time = now * .001
    const ease = 1 - Math.exp(-dt * 8)
    body.rotation.x += (.07 + targetY * .18 - body.rotation.x) * ease
    body.rotation.y += (-.29 + targetX * .43 + Math.sin(time * 1.1) * .07 - body.rotation.y) * ease
    body.rotation.z = .18 + Math.cos(time) * .035 - bump * .094
    body.position.y = Math.sin(time * 1.5) * .088
    keys[1].position.z = .858 - bump * .117
    bump *= Math.exp(-dt * 8)
    render()
  }

  function point(event: PointerEvent) {
    if (reduced || event.pointerType === 'touch') return
    const rect = canvas.getBoundingClientRect()
    targetX = (event.clientX - rect.left) / rect.width * 2 - 1
    targetY = (event.clientY - rect.top) / rect.height * 2 - 1
  }
  function reset() { targetX = 0; targetY = 0 }
  function run() {
    cancelAnimationFrame(frame)
    if (active && !document.hidden) {
      render()
      if (!reduced) frame = requestAnimationFrame(animate)
    }
  }
  const resize = new ResizeObserver(() => {
    const { clientWidth: width, clientHeight: height } = canvas
    if (!width || !height) return
    camera.aspect = width / height
    camera.updateProjectionMatrix()
    const size = Math.min(width, 354)
    renderer.setSize(size, Math.round(size / camera.aspect), false)
    render()
  })
  resize.observe(canvas)
  const observer = new IntersectionObserver(([entry]) => {
    active = entry.isIntersecting
    run()
  })
  observer.observe(canvas)
  document.addEventListener('visibilitychange', run)
  canvas.addEventListener('pointermove', point)
  canvas.addEventListener('pointerleave', reset)
  body.rotation.set(.07, -.29, .2)

  return {
    setProgress,
    setChapter(next: ScreenScene, progress: number) {
      if (chapter && chapter !== next && !reduced) bump = 1
      chapter = next
      drawScreen(lcd.ctx, chapter)
      lcd.map.needsUpdate = true
      actor.scale.setScalar(chapter.size * (96 / 90) * 2.84 / 600)
      setProgress(progress)
      render()
    },
    dispose() {
      observer.disconnect()
      resize.disconnect()
      document.removeEventListener('visibilitychange', run)
      cancelAnimationFrame(frame)
      canvas.removeEventListener('pointermove', point)
      canvas.removeEventListener('pointerleave', reset)
      shapes.forEach(shape => shape.dispose())
      materials.forEach(material => material.dispose())
      textures.forEach(texture => texture.dispose())
      renderer.dispose()
    },
  }
}

import {
  AmbientLight, CanvasTexture, CylinderGeometry, DirectionalLight, Group,
  Mesh, MeshBasicMaterial, MeshStandardMaterial, PerspectiveCamera,
  PlaneGeometry, Scene, SRGBColorSpace, WebGLRenderer,
  type BufferGeometry, type Material,
} from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import mark from '../../logos/sem-tipografia.svg'
import type { ScreenScene } from './HandheldView'

function drawScreen(ctx: CanvasRenderingContext2D, scene: ScreenScene) {
  ctx.fillStyle = '#f8f7f2'
  ctx.fillRect(0, 0, 600, 430)
  ctx.fillStyle = '#101010'
  ctx.fill(new Path2D(scene.art), 'evenodd')
  ctx.textAlign = 'center'
  ctx.font = 'bold 47px monospace'
  ctx.fillText(scene.title, 300, 370)
  ctx.fillStyle = '#10101018'
  for (let y = 0; y < 430; y += 6) ctx.fillRect(0, y, 600, 2)
}

export function buildHandheld(canvas: HTMLCanvasElement, reduced: boolean) {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: true })
  if (!gl) return null
  const renderer = new WebGLRenderer({ canvas, context: gl, alpha: true, antialias: true })
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7))
  const scene = new Scene()
  const camera = new PerspectiveCamera(30, 1, .1, 35)
  camera.position.z = 13.5
  const body = new Group()
  scene.add(body)
  const directional = new DirectionalLight(0xfffaf5, 2.25)
  directional.position.set(-4, 6, 5)
  const edge = new DirectionalLight(0xffc6bc, 2.1)
  edge.position.set(4, 1, -3)
  scene.add(directional, edge, new AmbientLight(0xffffff, 1.24))

  const materials = new Set<Material>()
  const shapes = new Set<BufferGeometry>()
  const black = new MeshStandardMaterial({ color: 0x181818 })
  const light = new MeshStandardMaterial({ color: 0xf8f7f2 })
  const red = new MeshStandardMaterial({ color: 0xff3838, roughness: .44 })
  const dark = new MeshStandardMaterial({ color: 0xb51e2b })
  const shell = new MeshStandardMaterial({ color: 0x2d2a2c })

  function part(geometry: BufferGeometry, material: Material, x: number, y: number, z: number) {
    materials.add(material)
    shapes.add(geometry)
    const mesh = new Mesh(geometry, material)
    mesh.position.set(x, y, z)
    body.add(mesh)
    return mesh
  }
  function box(w: number, h: number, depth: number, radius: number, material: Material, x: number, y: number, z: number) {
    return part(new RoundedBoxGeometry(w, h, depth, 3, radius), material, x, y, z)
  }
  box(3.8, 5.55, .6, .27, dark, 0, 0, -.25)
  box(3.78, 5.53, .25, .11, black, 0, 0, .04)
  box(3.8, 5.55, .58, .27, red, 0, 0, .375)
  box(3.39, 2.95, .17, .085, black, 0, .92, .684)
  box(2.99, 2.27, .075, .03, shell, 0, .97, .775)
  const screen = document.createElement('canvas')
  screen.width = 600
  screen.height = 430
  const ctx = screen.getContext('2d')!
  const texture = new CanvasTexture(screen)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 4
  part(new PlaneGeometry(2.84, 2.04), new MeshBasicMaterial({ map: texture }), 0, .97, .818)
  // Move one small quad in screen space. Scrolling never repaints or uploads the LCD texture.
  const face = document.createElement('canvas')
  face.width = face.height = 256
  const faceTexture = new CanvasTexture(face)
  faceTexture.colorSpace = SRGBColorSpace
  const actor = part(new PlaneGeometry(1, 1), new MeshBasicMaterial({ map: faceTexture, alphaTest: .5 }), 0, .97, .821)
  const logo = new Image()
  logo.onload = () => {
    const ink = face.getContext('2d')!
    ink.fillStyle = '#f8f7f2'
    ink.roundRect(0, 0, 256, 256, 48)
    ink.fill()
    ink.drawImage(logo, 8, 8, 240, 240)
    faceTexture.needsUpdate = true
    render()
  }
  logo.src = mark

  box(.12, .07, .05, .023, red, -1.33, -.29, .778)
  box(.91, .044, .05, .015, light, 0, -.29, .778)
  // D-pad, concave backing, action keys, pill switches, speaker grille
  function round(r: number, h: number, material: Material, x: number, y: number, z: number) {
    const knob = part(new CylinderGeometry(r, r, h, 44), material, x, y, z)
    knob.rotation.x = Math.PI / 2
  }
  round(.7, .04, dark, -.98, -1.36, .666)
  box(1.19, .405, .27, .05, black, -.98, -1.36, .79)
  box(.405, 1.19, .275, .05, black, -.98, -1.36, .791)
  round(.153, .045, shell, -.98, -1.36, .921)
  for (const [x, y] of [[.63, -1.56], [1.3, -1.22]]) {
    round(.351, .06, dark, x, y, .68)
    round(.3, .21, black, x, y, .765)
    round(.283, .164, light, x, y, .89)
  }
  for (const x of [-.32,.26]) box(.46,.133,.14,.05,black,x,-2.14,.686).rotation.z = .24
  for (let i = 0; i < 5; i++) box(.068, .4, .032, .014, dark, .94 + i*.147, -2.32 + i*.041, .667).rotation.z = .3
  box(.65, .12, .4, .04, black, -1, 2.77, 0)
  box(.1, .62, .4, .04, black, -1.905, 1.39, .14)

  let targetX = 0
  let targetY = 0
  let frame = 0
  let chapter: ScreenScene | undefined
  let active = false
  let bump = 0
  function render() {
    renderer.render(scene, camera)
  }
  function setProgress(t: number) {
    if (!chapter) return
    const { x, y, angle } = chapter.pose(t)
    actor.position.x = (x - 300) * 2.84 / 600
    actor.position.y = .97 + (215 - y) * 2.04 / 430
    actor.rotation.z = -angle * Math.PI / 180
  }

  function animate(now: number) {
    if (!active) return
    const time = reduced ? 0 : now * .001
    body.rotation.x += (.07 + targetY * .18 - body.rotation.x) * .08
    body.rotation.y += (-.29 + targetX * .43 + Math.sin(time * 1.1) * .07 - body.rotation.y) * .08
    body.rotation.z = .18 + Math.cos(time) * .035 + bump
    body.position.y = Math.sin(time * 1.5) * .102
    bump *= .92
    render()
    if (!reduced) frame = requestAnimationFrame(animate)
  }

  function point(event: PointerEvent) {
    if (reduced) return
    const rect = canvas.getBoundingClientRect()
    targetX = (event.clientX - rect.left) / rect.width * 2 - 1
    targetY = (event.clientY - rect.top) / rect.height * 2 - 1
  }
  function reset() { targetX = 0; targetY = 0 }
  const resize = new ResizeObserver(() => {
    const { clientWidth: width, clientHeight: height } = canvas
    if (!width || !height) return
    camera.aspect = width / height
    camera.updateProjectionMatrix()
    renderer.setSize(width, height, false)
    render()
  })
  resize.observe(canvas)
  const observer = new IntersectionObserver(([entry]) => {
    active = entry.isIntersecting
    cancelAnimationFrame(frame)
    if (active) frame = requestAnimationFrame(animate)
  })
  observer.observe(canvas)
  canvas.addEventListener('pointermove', point)
  canvas.addEventListener('pointerleave', reset)
  body.rotation.set(.07, -.29, .2)

  return {
    setProgress,
    setChapter(next: ScreenScene, progress: number) {
      if (chapter && chapter !== next && !reduced) bump = -.105
      chapter = next
      drawScreen(ctx, chapter)
      texture.needsUpdate = true
      actor.scale.setScalar(chapter.size * (256 / 240) * 2.84 / 600)
      setProgress(progress)
      render()
    },
    dispose() {
      logo.onload = null
      observer.disconnect()
      resize.disconnect()
      cancelAnimationFrame(frame)
      canvas.removeEventListener('pointermove', point)
      canvas.removeEventListener('pointerleave', reset)
      shapes.forEach(shape => shape.dispose())
      materials.forEach(material => material.dispose())
      faceTexture.dispose()
      texture.dispose()
      renderer.dispose()
    },
  }
}

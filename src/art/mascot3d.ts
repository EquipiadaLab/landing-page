import {
  BoxGeometry, CanvasTexture, CatmullRomCurve3, CircleGeometry, ExtrudeGeometry,
  Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, NearestFilter,
  PlaneGeometry, Shape, SRGBColorSpace, TubeGeometry, Vector3, AmbientLight, DirectionalLight,
  OrthographicCamera, Scene, Texture, WebGLRenderer, type Material, type BufferGeometry,
} from 'three'
import { makeHands } from './hands3d'
import { makeKicks } from './kicks3d'
import { pixelFinish } from './psx'

const ivory = '#f8f7f2'
const ink = '#101010'
const rad = Math.PI / 180
const ease = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

// The rig uses the same 720 × 660 drawing coordinates as the original key pose.
type Point = [number, number, number]
function fromDrawing([x, y, depth]: Point) {
  return new Vector3(x - 360, 330 - y, depth)
}

function decal(draw: (ctx: CanvasRenderingContext2D) => void) {
  const sheet = document.createElement('canvas')
  sheet.width = 250
  sheet.height = 238
  const ctx = sheet.getContext('2d')!
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  draw(ctx)
  const map = new CanvasTexture(sheet)
  map.colorSpace = SRGBColorSpace
  map.minFilter = map.magFilter = NearestFilter
  map.generateMipmaps = false
  return new Mesh(new PlaneGeometry(250, 238), new MeshBasicMaterial({ map, alphaTest: .46 }))
}

function caseGeometry(depth: number) {
  const shape = new Shape()
  shape.moveTo(-83, 119)
  shape.lineTo(83, 119)
  shape.quadraticCurveTo(125, 119, 125, 77)
  shape.lineTo(125, -77)
  shape.quadraticCurveTo(125, -119, 83, -119)
  shape.lineTo(-83, -119)
  shape.quadraticCurveTo(-125, -119, -125, -77)
  shape.lineTo(-125, 77)
  shape.quadraticCurveTo(-125, 119, -83, 119)
  return new ExtrudeGeometry(shape, {
    depth, curveSegments: 3, bevelEnabled: true, bevelSize: 6, bevelThickness: 6, bevelSegments: 1,
  }).translate(0, 0, -depth / 2)
}

function buildHead() {
  const head = new Group()
  const panel = new MeshStandardMaterial({ color: 0x39383c, flatShading: true, roughness: .62 })
  const dark = new MeshStandardMaterial({ color: 0x131316, flatShading: true, roughness: .62 })
  const white = new MeshBasicMaterial({ color: ivory })
  const body = new Mesh(caseGeometry(116), panel)
  body.position.z = -18
  const trim = new Mesh(caseGeometry(1), white)
  trim.position.z = 46
  const front = new Mesh(caseGeometry(17), dark)
  front.position.z = 60
  head.add(body, trim, front)

  // Screen print the grin on the front shell, keeping the eyes on a separate moving layer.
  const smile = decal(ctx => {
    ctx.fillStyle = ink
    ctx.beginPath()
    ctx.roundRect(0, 0, 250, 238, 44)
    ctx.fill()
    ctx.strokeStyle = '#514f51'
    ctx.lineWidth = 5
    ctx.stroke(new Path2D('M7 97V51Q6 6 57 6H166M180 232H204Q241 232 241 195'))
    ctx.fillStyle = ctx.strokeStyle = ivory
    ctx.lineWidth = 4
    ctx.stroke(new Path2D('M15 48Q20 16 54 14L110 12M127 11L139 11M14 127Q12 113 28 112M213 106Q229 94 238 108'))
    ctx.fill(new Path2D('M21 118Q130 178 232 109C226 177 192 217 124 217Q38 217 21 118Z'))
    ctx.strokeStyle = ink
    ctx.lineWidth = 5
    ctx.stroke(new Path2D('M21 144C66 199 174 210 231 134M51 127Q42 151 58 180M83 139Q75 162 87 186M120 143V222M158 141Q165 163 155 184M192 128Q203 147 192 172M62 170Q53 189 68 207M90 182Q83 201 95 219M152 183Q163 204 151 217M185 172Q198 182 183 204'))
  })
  smile.position.z = 74.8
  head.add(smile)

  const eyes = new Group()
  eyes.position.set(0, 41, 76)
  const whites = decal(ctx => {
    ctx.fillStyle = ivory
    ctx.fill(new Path2D('M41 101C30 61 53 29 80 36C108 43 120 98 90 120Q68 103 41 101ZM135 120C110 108 116 34 151 24C185 14 203 57 194 92Q170 92 135 120Z'))
  })
  whites.position.y = -41
  const gaze = new Group()
  const pupil = new MeshBasicMaterial({ color: ink })
  const disk = new CircleGeometry(1, 14)
  for (const x of [-54, 27]) {
    const iris = new Mesh(disk, pupil)
    iris.scale.set(14.6, 22, 1)
    iris.position.set(x, 0, 1)
    const catchlight = new Mesh(disk, white)
    catchlight.scale.set(4.2, 5.2, 1)
    catchlight.position.set(x - 5, 7, 2)
    gaze.add(iris, catchlight)
  }
  eyes.add(whites, gaze)
  const shades = decal(ctx => {
    const rim = new Path2D('M13 59H207V76H198V101H189V113H135V104H126V87H108V104H99V113H45V104H36V95H27V76H13Z')
    ctx.fillStyle = ink
    ctx.fill(rim)
    ctx.lineWidth = 5
    ctx.strokeStyle = ctx.fillStyle = ivory
    ctx.stroke(rim)
    for (const x of [39, 59, 134, 154]) {
      ctx.fillRect(x, 73, 10, 10)
      ctx.fillRect(x + 10, 83, 10, 10)
    }
  })
  shades.position.z = 80
  head.add(eyes, shades)

  // Cartridge vents on both sides, and a pixel heart on the back.
  const port = new BoxGeometry(4, 28, 7)
  for (const sign of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const vent = new Mesh(port, dark)
      vent.position.set(131 * sign, -39, 12 - i * 16)
      vent.rotation.x = .45
      head.add(vent)
    }
  }
  const back = decal(ctx => {
    ctx.fillStyle = '#ff3838'
    ctx.fill(new Path2D('M65 75H85V65H115V75H135V65H165V75H185V115H175V125H165V135H155V145H145V155H135V165H115V155H105V145H95V135H85V125H75V115H65Z'))
    ctx.fillStyle = ivory
    ctx.fillRect(84, 82, 19, 12)
  })
  // The bevel ends at -82. Keep the print above it, even at grazing angles.
  back.position.z = -82.8
  back.rotation.y = Math.PI
  head.add(back)

  return { head, gaze, eyes, shades }
}

export function makeMascot() {
  const group = new Group()
  const { head, gaze, eyes, shades } = buildHead()
  const { fist, rock } = makeHands()
  const { front, back } = makeKicks()
  const rubber = new MeshStandardMaterial({ color: 0x202024, roughness: .43, flatShading: true })
  function limb(end: Group, ...points: Point[]) {
    const joint = new Group()
    joint.position.copy(fromDrawing(points[0]))
    const path = points.map(point => fromDrawing(point).sub(joint.position))
    const hose = new TubeGeometry(new CatmullRomCurve3(path), 13, 19, 8)
    end.position.copy(path[path.length - 1])
    joint.add(new Mesh(hose, rubber), end)
    group.add(joint)
    return joint
  }
  const left = limb(fist, [235,229,0], [184,220,15], [143,250,55], [127,327,80])
  const right = limb(rock, [451,294,-18], [523,309,-13], [556,284,9], [559,227,34])
  const leading = limb(front, [318,333,5], [262,391,32], [252,431,57], [267,469,83])
  const trailing = limb(back, [394,333,-7], [415,407,-30], [458,452,-52], [526,435,-75])
  head.position.copy(fromDrawing([349, 245, 9]))
  group.add(head)

  function pose(time: number, t: number, x: number, y: number, rockstar: boolean) {
    const beat = Math.sin(time * 1.8)
    const fly = Math.sin(ease(.18, .94, t) * Math.PI)
    const turn = Math.sin(ease(.19, .96, t) * 2 * Math.PI)
    const landed = ease(.68, 1, t)
    const blink = Math.pow(Math.max(0, Math.cos(time * 1.47 + 2.9)), 290)
    group.rotation.set(-.065 * beat + .17 * fly, -.5 * turn - landed * .06 + x * .09, -.15 * fly + beat * .019, 'YXZ')
    group.position.y = beat * 5
    head.rotation.set(y * -.065 + .04, -.29 + .1 * x + .09 * fly, (.21 - t * .16) + .038 * beat - .05 * x, 'ZXY')
    gaze.position.set(x * 10, -y * 7, 0)
    eyes.scale.y = 1 - .96 * blink
    eyes.visible = !rockstar
    shades.visible = rockstar
    right.rotation.z = (.06 * beat - .22 * fly)
    rock.rotation.z = rad * (6 * beat + 12 * Math.sin(time * 4) * landed)
    left.rotation.z = .11 * beat + .13 * fly
    fist.rotation.y = beat * .12
    leading.rotation.z = -.055 * beat + .21 * fly
    front.rotation.x = .09 * beat + .12 * fly
    trailing.rotation.z = .058 * beat - .16 * fly
    back.rotation.y = .1 * beat
  }
  pose(0, 0, 0, 0, false)
  return { group, pose }
}

// The turntable has its own pivot so user-controlled rotation and the pose compose.
export function makeDisplayMascot() {
  const model = makeMascot()
  const group = new Group()
  group.scale.setScalar(.006)
  group.add(model.group)
  return {
    group,
    update(time: number, _chapter: number, scroll: number) {
      model.pose(time, .15, 0, .45 - scroll, false)
    },
  }
}

export function mountActor(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, powerPreference: 'low-power' })
  if (!gl) return
  const renderer = new WebGLRenderer({ canvas, context: gl, alpha: true, antialias: false })
  // Give the waving glove and the shoe room to swing outside the drawing.
  // Match the extra 10% on each edge to the canvas inset in style.css.
  renderer.setSize(504, 462, false)
  const scene = new Scene()
  const camera = new OrthographicCamera(-432, 432, 396, -396, 1, 1800)
  camera.position.z = 900
  const key = new DirectionalLight(0xfffcf5, 2.55)
  key.position.set(-4, 6, 5)
  const rim = new DirectionalLight(0xffb7ac, 2.6)
  rim.position.set(4, 2, -3)
  const actor = makeMascot()
  scene.add(actor.group, key, rim, new AmbientLight(0xfffbf4, 1.64))
  const materials = new Set<Material>()
  const shapes = new Set<BufferGeometry>()
  actor.group.traverse(part => {
    if (!(part instanceof Mesh)) return
    shapes.add(part.geometry)
    for (const mat of [part.material].flat()) materials.add(mat)
  })
  materials.forEach(pixelFinish)
  return {
    draw(time: number, t: number, x: number, y: number, shades: boolean) {
      actor.pose(time, t, x, y, shades)
      renderer.render(scene, camera)
    },
    dispose() {
      materials.forEach(material => {
        if ('map' in material && material.map instanceof Texture) material.map.dispose()
        material.dispose()
      })
      shapes.forEach(shape => shape.dispose())
      renderer.dispose()
    },
  }
}

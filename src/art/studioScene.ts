import { brand, pigment } from './palette.ts'
import {
  BoxGeometry, BufferGeometry, CanvasTexture, CatmullRomCurve3, Color, CylinderGeometry,
  Float32BufferAttribute, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, NearestFilter,
  PlaneGeometry, SRGBColorSpace, TorusGeometry, TubeGeometry, Vector3,
} from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { logo } from './sticker'

type Point = [number, number, number]
const { primary, primaryDark, black: ink, gray: charcoal, white, muted: sand } = pigment
const ivory = 0xe5e3df, grey = 0x76737c

function bitmap(width: number, height: number, paint: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  paint(canvas.getContext('2d')!)
  const map = new CanvasTexture(canvas)
  map.colorSpace = SRGBColorSpace
  map.magFilter = map.minFilter = NearestFilter
  map.generateMipmaps = false
  return map
}

// Paint the original mark into the sprite once. No image decoding race on static frames.
function mascot() {
  return bitmap(104, 104, ctx => {
    ctx.strokeStyle = brand.white
    ctx.lineWidth = 6
    ctx.beginPath()
    ctx.roundRect(4, 4, 96, 96, 18)
    ctx.stroke()
    logo(ctx, 4, 4, 96)
  })
}

function channel(chapter: number) {
  return bitmap(160, 120, ctx => {
    const color = ctx.createRadialGradient(80, 56, 30, 80, 56, 100)
    color.addColorStop(0, brand.primary)
    color.addColorStop(.76, brand.primaryDark)
    color.addColorStop(1, '#39136f')
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.roundRect(0, 0, 160, 120, 13)
    ctx.fill()
    ctx.clip()
    ctx.fillStyle = '#1e073b38'
    for (let i = 0; i < 120; i += 4) ctx.fillRect(0, i, 160, 1)
    ctx.fillStyle = brand.white
    if (chapter === 0) {
      const heart = ['0110110', '1111111', '1111111', '0111110', '0011100', '0001000']
      for (let n = 0; n < 4; n++) {
        heart.forEach((row, y) => [...row].forEach((p, x) => {
          if (p === '1') ctx.fillRect(43 + n * 20 + 2 * x, 98 + 2 * y, 2, 2)
        }))
      }
      for (const [x, y] of [[22, 31], [134, 70], [21, 76], [140, 42]]) {
        ctx.fillRect(x - 2, y - 7, 4, 14)
        ctx.fillRect(x - 7, y - 2, 14, 4)
      }
    } else if (chapter === 1) {
      for (let n = 0; n < 10; n++) {
        const height = [11, 29, 20, 9, 35, 26, 14, 8, 26, 16][n]
        ctx.fillRect(n * 16 + 2, 100 - height, 12, height)
        ctx.fillRect(n * 16 + 2, 94 - height, 12, 3)
      }
      ctx.fillRect(0, 104, 160, 3)
    } else {
      ctx.strokeStyle = brand.white
      ctx.lineWidth = 2
      for (let n = 0; n < 5; n++) {
        ctx.beginPath()
        ctx.ellipse(80, 60, 75, 20, -.66 + n * .33, 0, 2 * Math.PI)
        ctx.stroke()
      }
    }
    ctx.fillStyle = '#fff3'
    ctx.beginPath()
    ctx.moveTo(3, 3)
    ctx.lineTo(55, 3)
    ctx.lineTo(3, 42)
    ctx.fill()
  })
}

// Author the props in local coordinates, then bake the rigid geometry and its colors
// into a single mesh. Even the keyboard and every grille share the same draw call.
function workshop() {
  const root = new Group()
  const parts: { space: Group; geometry: BufferGeometry; color: number }[] = []
  function frame(parent: Group, x: number, y: number, z: number, yaw = 0) {
    const space = new Group()
    space.position.set(x, y, z)
    space.rotation.y = yaw
    parent.add(space)
    return space
  }
  function solid(parent: Group, geometry: BufferGeometry, color: number, x: number, y: number, z: number) {
    const space = frame(parent, x, y, z)
    parts.push({ space, geometry, color })
    return space
  }
  function box(p: Group, color: number, x: number, y: number, z: number, w: number, h: number, d: number, r = 0) {
    return solid(p, r ? new RoundedBoxGeometry(w, h, d, 1, r) : new BoxGeometry(w, h, d), color, x, y, z)
  }
  function drum(p: Group, color: number, x: number, y: number, z: number, r: number, h: number, base = r) {
    return solid(p, new CylinderGeometry(r, base, h, 12), color, x, y, z)
  }
  function cord(p: Group, points: Point[], thickness = .034) {
    const curve = new CatmullRomCurve3(points.map(xyz => new Vector3(...xyz)))
    solid(p, new TubeGeometry(curve, points.length * 4, thickness, 5), ink, 0, 0, 0)
  }
  function bake() {
    const vertices: number[] = [], colors: number[] = []
    const tint = new Color()
    root.updateMatrixWorld(true)
    for (const { space, geometry, color } of parts) {
      geometry.applyMatrix4(space.matrixWorld)
      const xyz = geometry.getAttribute('position')
      const index = geometry.index
      tint.setHex(color)
      for (let i = 0; i < (index?.count ?? xyz.count); i++) {
        const v = index ? index.getX(i) : i
        vertices.push(xyz.getX(v), xyz.getY(v), xyz.getZ(v))
        colors.push(tint.r, tint.g, tint.b)
      }
      geometry.dispose()
    }
    const geometry = new BufferGeometry()
    geometry.setAttribute('position', new Float32BufferAttribute(vertices, 3))
    geometry.setAttribute('color', new Float32BufferAttribute(colors, 3))
    geometry.computeVertexNormals()
    return new Mesh(geometry, new MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: .83 }))
  }
  return { root, frame, solid, box, drum, cord, bake }
}

type Shop = ReturnType<typeof workshop>

function cabinet({ root, frame, box, drum }: Shop) {
  box(root, ink, 0, -.41, 0, 8.44, .21, 4.48, .09)
  box(root, primaryDark, 0, -.29, 0, 8.53, .22, 4.5, .08)
  box(root, primary, 0, -.17, 0, 8.6, .25, 4.6, .09)
  box(root, 0x504950, 0, -.044, 0, 8.53, .088, 4.51, .042)
  for (const x of [-3.5, 3.5]) {
    const leg = frame(root, x, -.86, .05)
    box(leg, charcoal, 0, 0, 0, .59, .76, 3.42, .06)
    box(leg, grey, 0, -.29, 0, .67, .27, 3.55, .05)
    box(leg, ink, 0, -.47, 0, .71, .17, 3.6, .05)
    box(leg, primaryDark, 0, -.02, 1.72, .37, .4, .045)
  }
  for (let i = 0; i < 7; i++) {
    box(root, white, -3.78 + i * .24, -.17, 2.308, .116, .16, .012).rotation.z = -.46
  }
  // Weight of the monitor, turntable and chamfered cabinet.
  drum(root, 0x28252a, .1, .007, -.64, 1, .012).scale.set(2.15, 1, 1.25)
  drum(root, charcoal, 0, .1, -.76, .93, .18, 1.23).scale.x = 1.33
  box(root, sand, 0, .246, -.74, 3.03, .2, 1.82, .09)
  box(root, 0xb1aeba, 0, 1.96, -1.36, 3.15, 2.84, 1.63, .24)
  box(root, grey, 0, 1.95, -.75, 3.63, 3.12, .16, .075)
  box(root, ivory, 0, 1.95, -.08, 3.76, 3.28, 1.29, .2)
  box(root, sand, 0, 2.108, .542, 3.48, 2.66, .16, .08)
  box(root, charcoal, 0, 2.108, .61, 3.35, 2.51, .19, .09)
  box(root, ink, 0, 2.108, .675, 3.26, 2.42, .14, .07)
  for (let i = 0; i < 8; i++) {
    box(root, grey, 1.575, 2.84 - .117 * i, -1.374, .016, .063, 1.04)
    box(root, grey, 1.88, 3.23 - .113 * i, -.195, .013, .055, .6)
    box(root, grey, .59 + i * .129, 3.594, -.073, .069, .014, .65)
    box(root, grey, -1.47 + i * .105, .625, .568, .056, .147, .024)
  }
  box(root, charcoal, 0, .612, .57, .58, .171, .023, .01)
  for (let i = -1; i <= 1; i++) {
    box(root, primary, i * .126, .612, .59, .079, .109, .023).rotation.z = -.42
    box(root, sand, .97 + i * .201, .61, .593, .153, .152, .091, .03)
  }
  drum(root, primaryDark, 1.477, .609, .591, .11, .09).rotation.x = Math.PI / 2
  drum(root, primary, 1.477, .609, .64, .072, .034).rotation.x = Math.PI / 2
  // Purple tape and an offset cream label on the exposed side panel.
  const sticker = frame(root, 1.888, 1.43, -.03, Math.PI / 2)
  sticker.rotation.order = 'YXZ'
  sticker.rotation.z = -.28
  box(sticker, primary, 0, 0, 0, .66, .56, .014)
  box(sticker, white, 0, 0, .012, .43, .11, .015)
  box(sticker, white, 0, 0, .015, .11, .4, .015)
}

function audio({ root, frame, box, drum, cord }: Shop) {
  for (const side of [-1, 1]) {
    const speaker = frame(root, side * 2.535, 0, -.4, -side * .16)
    box(speaker, 0x292529, .034, .011, 0, 1.17, .02, 1.28)
    box(speaker, sand, 0, .927, -.05, 1.06, 1.8, 1.13, .09)
    box(speaker, ivory, 0, .927, .406, 1.02, 1.76, .28, .08)
    box(speaker, charcoal, 0, .938, .55, .925, 1.61, .11, .054)
    for (const [y, r] of [[1.405, .214], [.682, .42]]) {
      drum(speaker, ink, 0, y, .61, r, .07).rotation.x = Math.PI / 2
      drum(speaker, grey, 0, y, .652, r * .82, .02).rotation.x = Math.PI / 2
      drum(speaker, ink, 0, y, .68, r * .62, .046, r * .74).rotation.x = Math.PI / 2
      drum(speaker, y < 1 ? primary : white, 0, y, .717, r * .29, .063, r * .39).rotation.x = Math.PI / 2
    }
    cord(root, [[side * 2.47, .48, -.86], [side * 2.38, .25, -1.74], [side * 1.9, .37, -1.83], [side * 1.5, .65, -1.3]])
  }
}

function keyboard({ root, frame, box, cord }: Shop) {
  const keys = frame(root, -.3, .115, 1.45, -.047)
  keys.rotation.x = .09
  box(keys, ink, .017, -.085, .013, 3.54, .085, 1.17, .04)
  box(keys, ivory, 0, 0, 0, 3.49, .15, 1.13, .06)
  box(keys, charcoal, 0, .078, 0, 3.31, .035, .966)
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 14; col++) {
      const accent = (row === 0 && col === 0) || (row === 1 && col === 2) ||
        (row === 2 && col >= 1 && col <= 3) || (col === 13 && row === 2)
      const space = row === 3 && col === 4
      const w = space ? 6 : 1
      box(keys, accent ? primary : col === 0 || row === 3 ? sand : white,
        .232 * (col - 6.5 + (w - 1) / 2), .135, .233 * (row - 1.5), .232 * w - .037, .11, .192)
      if (space) col += 5
    }
  }
  cord(root, [[-.7, .133, .95], [-.89, .067, .548], [-1.51, .085, .489], [-1.655, .32, -.31]])
  const mouse = frame(root, 1.764, .065, 1.41, -.104)
  box(mouse, ink, 0, 0, 0, .476, .111, .749, .055)
  box(mouse, ivory, 0, .126, .066, .481, .245, .629, .118)
  for (const side of [-1, 1]) box(mouse, sand, side * .117, .1, -.201, .215, .212, .325, .061)
  box(mouse, charcoal, 0, .205, -.166, .051, .078, .19)
  cord(root, [[1.765, .16, 1.1], [1.803, .07, .581], [1.593, .06, .385], [1.33, .076, .266], [1.31, .24, .147]])
}

function pad({ root, frame, box, drum, cord }: Shop) {
  const controller = frame(root, 3.05, .11, 1.251, .318)
  drum(controller, 0x292429, 0, -.09, .024, .57, .028).scale.x = 1.75
  box(controller, ink, 0, .1, -.12, 1.35, .248, .78, .105)
  box(controller, primary, 0, .159, -.09, 1.34, .245, .74, .105)
  for (const side of [-1, 1]) {
    const grip = frame(controller, side * .535, 0, 0, side * .296)
    box(grip, ink, 0, .058, .23, .49, .245, .856, .115)
    box(grip, primary, 0, .139, .23, .49, .287, .852, .14)
    drum(grip, primaryDark, 0, .097, -.087, .406, .25)
    drum(grip, primary, 0, .203, -.087, .39, .196, .409)
    box(grip, charcoal, 0, .158, -.473, .46, .126, .162, .054)
    box(controller, ink, .11 * side, .283, .025, .139, .046, .069).rotation.y = .27
  }
  box(controller, ink, -.564, .33, -.066, .524, .099, .18, .035)
  box(controller, ink, -.564, .33, -.066, .18, .101, .524, .035)
  for (let i = 0; i < 4; i++) {
    const x = .569 + Math.cos(i * Math.PI / 2) * .195
    const z = -.065 + Math.sin(i * Math.PI / 2) * .195
    drum(controller, ink, x, .317, z, .113, .045)
    drum(controller, i % 2 ? ivory : charcoal, x, .353, z, .091, .074)
  }
  cord(root, [[2.89, .291, .875], [2.95, .108, .497], [3.578, .065, .383], [3.738, .052, -.635], [3.21, .153, -1.384], [2.048, .156, -1.167], [1.368, .126, -.827]])
}

function notes({ root, frame, box, drum, solid }: Shop) {
  // Coffee, manuscript and a pencil balanced across the page.
  const mug = frame(root, -3.694, 0, .156, -.3)
  drum(mug, ink, 0, .014, 0, .396, .025)
  drum(mug, primaryDark, 0, .084, 0, .307, .115)
  drum(mug, primary, 0, .42, 0, .357, .639, .308)
  drum(mug, ivory, 0, .736, 0, .355, .048)
  drum(mug, 0x311b1c, 0, .761, 0, .296, .009)
  solid(mug, new TorusGeometry(.218, .067, 5, 10), primary, -.359, .439, 0)
  box(mug, white, 0, .465, .345, .242, .082, .018)
  box(mug, white, 0, .465, .344, .082, .25, .018)
  const pad = frame(root, -3.054, 0, 1.356, .179)
  box(pad, ink, 0, .034, .016, 1.49, .061, 1.149)
  box(pad, primary, 0, .092, 0, 1.45, .066, 1.126)
  for (const side of [-1, 1]) {
    box(pad, ivory, .346 * side, .145, 0, .674, .099, 1.019)
    for (let i = 0; i < 4; i++) {
      box(pad, grey, .346 * side, .198, -.291 + i * .159, .469 - i * .045, .012, .039)
    }
  }
  const pen = frame(pad, -.294, .239, .032, -.524)
  pen.rotation.x = Math.PI / 2
  pen.rotation.order = 'YXZ'
  drum(pen, primary, 0, 0, 0, .052, .951)
  drum(pen, ink, 0, -.457, 0, .055, .09)
  drum(pen, sand, 0, .549, 0, .01, .151, .052)
}

function light({ root, frame, drum, box, cord }: Shop) {
  const stand = frame(root, -3.712, 0, -1.143)
  drum(stand, ink, 0, .059, 0, .51, .111)
  drum(stand, primary, 0, .156, 0, .363, .169, .492)
  const joints = [[0, .26], [-.499, 1.975], [.54, 3.621]]
  joints.forEach(([x, y], i) => {
    if (i > 0) {
      const [a, b] = joints[i - 1]
      for (const dz of [-.088, .088]) {
        const bar = box(stand, primary, (a + x) / 2, (b + y) / 2, dz, .129, Math.hypot(x - a, y - b), .104)
        bar.rotation.z = Math.atan2(a - x, y - b)
      }
    }
    drum(stand, ink, x, y, 0, .197, .328).rotation.x = Math.PI / 2
    drum(stand, ivory, x, y, .166, .083, .057).rotation.x = Math.PI / 2
  })
  cord(stand, [[0, .1, -.2], [-.44, .81, -.24], [-.599, 1.93, -.15], [-.312, 2.44, -.15], [.53, 3.62, -.09]])
  const shade = frame(stand, .63, 3.698, 0)
  shade.rotation.set(-.567, 0, .598)
  drum(shade, ink, 0, .189, 0, .152, .336)
  drum(shade, primaryDark, 0, -.031, 0, .308, .398, .364)
  drum(shade, primary, 0, -.49, 0, .342, .587, .674)
  drum(shade, primaryDark, 0, -.813, 0, .702, .093)
  drum(shade, white, 0, -.861, 0, .637, .046)
  drum(shade, white, 0, -.932, 0, .236, .145, .133)
  // Three short rays.
  for (let i = -1; i <= 1; i++) {
    box(shade, white, .391 * i, -1.28, .064, .066, i ? .216 : .311, .071).rotation.z = .18 * i
  }
}

export function makeStudio() {
  const kit = workshop()
  cabinet(kit)
  audio(kit)
  keyboard(kit)
  pad(kit)
  notes(kit)
  light(kit)
  const group = new Group()
  group.add(kit.bake())

  const glass = new PlaneGeometry(3.11, 2.288)
  const channels = [0, 1, 2].map(i => {
    const display = new Mesh(glass, new MeshBasicMaterial({ map: channel(i), alphaTest: .5 }))
    display.position.set(0, 2.108, .754)
    group.add(display)
    return display
  })
  const face = new Mesh(new PlaneGeometry(1, 1), new MeshBasicMaterial({ map: mascot(), alphaTest: .5 }))
  group.add(face)

  function update(time: number, chapter: number, scroll: number) {
    channels.forEach((layer, id) => { layer.visible = id === chapter })
    const beat = Math.sin(time * 2)
    const turn = scroll * 2 - 1
    const jump = Math.abs(Math.sin(time * 2.85 + turn * 2))
    face.position.set(.39 * turn + .054 * beat, chapter === 1 ? 2.26 + .328 * jump : (chapter ? 2.104 : 2.272) + .055 * beat, .772)
    face.rotation.z = .089 * beat + turn * .18 + (chapter === 1 ? -.24 : .13)
    face.scale.setScalar(chapter === 0 ? 1.394 : chapter === 1 ? .976 : 1.184)
  }
  update(0, 0, .5)
  return { group, update }
}

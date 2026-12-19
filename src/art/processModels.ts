import { brand } from './palette.ts'
import {
    BoxGeometry, CanvasTexture, CylinderGeometry, ExtrudeGeometry, Group, Mesh,
    MeshBasicMaterial, MeshStandardMaterial, NearestFilter, NearestMipmapLinearFilter,
    PlaneGeometry, Shape, SRGBColorSpace, Vector2, type BufferGeometry,
} from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { logo } from './sticker'

const { primary, primaryDark, black: ink, gray, white: paper, muted: putty } = brand
const sides = [-1, 1]
type Painter = (c: CanvasRenderingContext2D, width: number, height: number) => void
type Outline = [number, number][]

function checker(c: CanvasRenderingContext2D, x: number, y: number, unit: number, count: number) {
  for (let i = 0; i < count; i++) c.fillRect(x + unit * i, y + (i % 2) * unit, unit, unit)
}

// A flat bevel catches the light on each edge without rounding away the polygonal silhouette.
function bevel(points: Outline, depth: number, size: number) {
  const shape = new Shape(points.map(([x, y]) => new Vector2(x, y)))
  const core = depth - 2 * size
  const geo = new ExtrudeGeometry(shape, {
    depth: core, bevelThickness: size, bevelSize: size, bevelSegments: 1, steps: 1,
  })
  return geo.translate(0, 0, -core / 2)
}

// Batch repeated screws, ribs and contacts per finish, keeping moving controls
// and the printed labels separate. No source geometry has been uploaded yet.
function batch(parent: Group, moving: Mesh[] = []) {
  const fixed = new Map<MeshStandardMaterial, Mesh[]>()
  for (const child of parent.children) {
    if (child instanceof Group) batch(child)
    if (!(child instanceof Mesh) || !(child.material instanceof MeshStandardMaterial) || moving.includes(child)) continue
    const meshes = fixed.get(child.material) ?? []
    meshes.push(child)
    fixed.set(child.material, meshes)
  }
  for (const [material, meshes] of fixed) {
    if (meshes.length < 2) continue
    const shapes = meshes.map(mesh => {
      mesh.updateMatrix()
      const geo = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry
      return geo.applyMatrix4(mesh.matrix)
    })
    parent.remove(...meshes)
    parent.add(new Mesh(mergeGeometries(shapes), material))
  }
}

function parts() {
  const group = new Group()
  const finishes = new Map<string, MeshStandardMaterial>()
  function place(geo: BufferGeometry, shade: string, x: number, y: number, z: number, parent = group) {
    if (!finishes.has(shade)) finishes.set(shade, new MeshStandardMaterial({
      color: shade, roughness: .73, flatShading: true,
    }))
    const mesh = new Mesh(geo, finishes.get(shade)!)
    mesh.position.set(x, y, z)
    parent.add(mesh)
    return mesh
  }
  function box(w: number, h: number, d: number, shade: string, x: number, y: number, z: number, parent = group) {
    return place(new BoxGeometry(w, h, d), shade, x, y, z, parent)
  }
  function disc(r: number, d: number, shade: string, x: number, y: number, z: number, parent = group, segments = 12) {
    const geo = new CylinderGeometry(r, r, d, segments).rotateX(Math.PI / 2)
    return place(geo, shade, x, y, z, parent)
  }
  function decal(w: number, h: number, x: number, y: number, z: number, paint: Painter) {
    const sheet = document.createElement('canvas')
    sheet.width = Math.round(88 * w)
    sheet.height = Math.round(88 * h)
    paint(sheet.getContext('2d')!, sheet.width, sheet.height)
    const map = new CanvasTexture(sheet)
    map.colorSpace = SRGBColorSpace
    map.magFilter = NearestFilter
    map.minFilter = NearestMipmapLinearFilter
    const mesh = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ map, alphaTest: .45 }))
    mesh.position.set(x, y, z)
    if (z < 0) mesh.rotation.y = Math.PI
    group.add(mesh)
    return mesh
  }
  function screw(x: number, y: number, z: number) {
    const sign = Math.sign(z)
    disc(.079, .017, ink, x, y, z, group, 8)
    disc(.055, .022, putty, x, y, z + sign * .004, group, 8)
    box(.081, .019, .012, ink, x, y, z + sign * .015).rotation.z = x > 0 ? .72 : -.4
  }
  return { group, place, box, disc, decal, screw }
}

const serial: Painter = (c, w, h) => {
  c.fillStyle = paper
  c.fillRect(0, 0, w, h)
  logo(c, 5, 5, h - 10)
  c.fillStyle = ink
  c.font = 'bold 12px monospace'
  c.fillText('EQUIPIADA', h + 3, 15)
  for (let i = h + 3; i < w - 7; i += 4) c.fillRect(i, 20, 1 + i % 3, h - 25)
  c.fillStyle = primary
  checker(c, w - 36, 5, 5, 6)
}

const starburst: Painter = (c, w, h) => {
  c.fillStyle = primary
  c.fillRect(0, 0, w, h)
  c.save()
  c.translate(w / 2, h * .55)
  c.fillStyle = primaryDark
  for (let i = 0; i < 19; i++) {
    c.rotate(Math.PI * 2 / 19)
    c.beginPath()
    c.moveTo(0, 0)
    c.lineTo(w, -24)
    c.lineTo(w, 24)
    c.fill()
  }
  c.restore()
  c.fillStyle = paper
  for (const [x, y, size] of [[29, 63, 12], [71, 125, 8], [w - 34, 145, 14], [w - 84, 45, 7]]) {
    c.fillRect(x - size, y - 2, size * 2, 4)
    c.fillRect(x - 2, y - size, 4, 2 * size)
  }
  for (const side of sides) {
    c.save()
    c.translate(w / 2 + side * 82, h * .54)
    c.scale(side, 1)
    c.fill(new Path2D('M0 6L32 -30L24 -9L53 -20L13 18L21 -1Z'))
    c.restore()
  }
  c.fillRect(0, 0, w, 25)
  c.fillStyle = ink
  c.font = '20px "Lilita One", sans-serif'
  c.fillText('EQUIPIADA', 7, 20)
  checker(c, w - 103, 5, 8, 12)
}

function cartridge() {
  const { group, place, box, screw, decal } = parts()
  const shell: Outline = [
    [-1.88, 1.37], [-1.6, 1.65], [1.59, 1.65], [1.88, 1.37], [1.88, -.78],
    [1.72, -.94], [1.72, -1.59], [-1.72, -1.59], [-1.72, -.94], [-1.88, -.78],
  ]
  place(bevel(shell, .25, .08), primaryDark, 0, 0, -.165)
  place(bevel(shell, .1, .041), ink, 0, 0, -.019)
  place(bevel(shell, .32, .091), primary, 0, 0, .18)
  box(3.39, 2.17, .052, primaryDark, 0, .13, .345)
  box(3.31, 2.09, .04, ink, 0, .13, .379)
  decal(3.23, 2.01, 0, .13, .402, starburst)
  const sticker = decal(1.42, 1.42, 0, -.015, .415, (c, w, h) => {
    c.fillStyle = paper
    c.beginPath()
    c.roundRect(0, 0, w, h, 23)
    c.fill()
    logo(c, 4, 4, w - 8)
  })
  for (const s of sides) {
    for (let i = 0; i < 4; i++) box(.16, .064, .58, primaryDark, s * 1.92, 1.13 - .14 * i, .035)
    screw(s * 1.48, -1.17, .346)
    screw(s * 1.53, 1.25, -.293)
    screw(s * 1.53, -1.27, -.293)
    box(2.45, .048, .042, primaryDark, 0, 1.437 + s * .062, .35)
    for (let i = 0; i < 3; i++) box(.58, .04, .021, primary, s * 1.26, -.69 - i * .127, -.295)
  }
  // Recessed board and exposed edge connector.
  box(2.62, .32, .073, primaryDark, 0, -1.48, .315)
  box(2.54, .25, .095, ink, 0, -1.5, .325)
  for (let i = 0; i < 19; i++) box(.083, .184, .028, '#ecc87e', (i - 9) * .13, -1.517, .375)
  place(bevel([[-.17, .05], [.17, .05], [0, -.1]], .031, .01), primaryDark, 0, -1.134, .353)
  box(2.81, 1.07, .039, ink, 0, .35, -.299)
  decal(2.58, .85, 0, .35, -.323, serial)
  batch(group)
  return {
    group,
    update(time: number, _chapter: number, scroll: number) {
      sticker.rotation.z = .16 + Math.sin(time * 1.7) * .06 + (scroll - .5) * .42
      sticker.position.y = -.013 + .035 * Math.sin(time * 2.1)
    },
  }
}

function controller() {
  const { group, place, box, disc, screw, decal } = parts()
  const shell: Outline = [
    [-1.37, .9], [1.36, .9], [1.66, .78], [1.79, .53], [1.96, -.8],
    [1.86, -1.05], [1.62, -1.14], [1.39, -1.07], [.94, -.57], [.77, -.57],
    [.59, -.69], [.4, -.69], [.16, -.54], [-.17, -.54], [-.39, -.67],
    [-.64, -.67], [-.83, -.57], [-.97, -.57], [-1.4, -1.07], [-1.63, -1.14],
    [-1.87, -1.05], [-1.96, -.8], [-1.79, .53], [-1.66, .78],
  ]
  place(bevel(shell, .31, .115), primary, 0, 0, -.283)
  place(bevel(shell, .149, .056), ink, 0, 0, -.099)
  place(bevel(shell, .34, .092), paper, 0, 0, .106)
  for (const s of sides) {
    box(.96, .2, .38, ink, 1.18 * s, .936, -.143)
    box(.8, .26, .27, primary, 1.18 * s, .982, -.108)
    box(.69, .058, .13, primaryDark, 1.18 * s, 1.114, -.154)
    box(.2, .075, .069, gray, .175 * s, -.025, .295).rotation.z = .32
    for (let i = 0; i < 3; i++) {
      box(.299, .045, .025, putty, (1.52 + .038 * i) * s, -.51 - i * .1, .28).rotation.z = .58 * s
      box(.299, .049, .03, primaryDark, (1.52 + .038 * i) * s, -.51 - i * .1, -.446).rotation.z = .58 * s
    }
    screw(1.54 * s, .58, -.44)
    screw(1.16 * s, -.296, -.44)
  }
  box(.47, .112, .2, ink, 0, 1.013, -.116)
  box(.25, .141, .115, putty, 0, 1.029, -.116)
  box(.14, .151, .071, ink, 0, 1.032, -.116)
  box(1.69, .93, .08, primaryDark, 0, .057, -.443)
  decal(1.39, .576, 0, .083, -.487, serial)
  // Analog modules, with independent rocking caps above recessed octagonal gates.
  function stick(x: number, y: number, size: number) {
    disc(.441 * size, .066, putty, x, y, .292, group, 8)
    disc(.395 * size, .073, gray, x, y, .312, group, 8)
    disc(.316 * size, .072, ink, x, y, .326)
    const module = new Group()
    module.position.set(x, y, .349)
    group.add(module)
    disc(.124 * size, .22, primary, 0, 0, .094, module)
    disc(.275 * size, .104, gray, 0, 0, .21, module)
    disc(.249 * size, .06, ink, 0, 0, .256, module)
    disc(.181 * size, .035, gray, 0, 0, .278, module)
    return module
  }
  const left = stick(-1.19, .298, 1.05)
  const right = stick(.543, -.296, .824)
  disc(.349, .066, putty, -.556, -.288, .285)
  const pad: Outline = [
    [-.086,.289], [.086,.289], [.086,.086], [.289,.086], [.289,-.086], [.086,-.086],
    [.086,-.289], [-.086,-.289], [-.086,-.086], [-.289,-.086], [-.289,.086], [-.086,.086],
  ]
  place(bevel(pad, .153, .018), ink, -.556, -.288, .367)
  disc(.062, .017, gray, -.556, -.288, .445)
  const buttons = [primary, ink, ink, primary].map((shade, i) => {
    const x = 1.174 + .329 * Math.cos(i * Math.PI / 2)
    const y = .274 + .327 * Math.sin(i * Math.PI / 2)
    disc(.188, .058, putty, x, y, .296)
    disc(.162, .073, gray, x, y, .312)
    return disc(.139, .119, shade, x, y, .373)
  })
  const badge = decal(.51, .51, 0, .519, .284, (c, w) => logo(c, 0, 0, w))
  box(.21, .049, .026, primary, 0, -.254, .279)
  batch(group, buttons)
  return {
    group,
    update(time: number, _chapter: number, scroll: number) {
      left.rotation.x = .32 * Math.cos(time * 1.9)
      left.rotation.y = .37 * Math.sin(time * 1.9 + scroll * 3)
      right.rotation.x = (scroll - .5) * .62
      badge.rotation.z = .09 + left.rotation.y * .44
      buttons.forEach((key, i) => {
        key.position.z = .38 - .062 * Math.max(0, Math.cos(time * 2.4 + i * Math.PI / 2)) ** 8
      })
    },
  }
}

function cassette() {
  const { group, place, box, disc, screw, decal } = parts()
  const outline: Outline = [
    [-1.95, 1.11], [-1.85, 1.22], [1.85, 1.22], [1.95, 1.11],
    [1.95, -1.11], [1.85, -1.22], [-1.85, -1.22], [-1.95, -1.11],
  ]
  place(bevel(outline, .17, .045), ink, 0, 0, 0)
  const wheels: Group[] = []
  for (const side of sides) {
    const front = side === 1
    const rim = front ? primary : primaryDark
    const body = new Group()
    if (!front) body.rotation.y = Math.PI
    group.add(body)
    place(bevel(outline, .155, .057), rim, 0, 0, .13, body)
    box(3.47, 1.71, .031, ink, 0, .194, .212, body)
    decal(3.38, 1.62, 0, .194, .231 * side, (c, w, h) => {
      c.fillStyle = paper
      c.fillRect(0, 0, w, h)
      c.fillStyle = primary
      c.fillRect(0, 31, w, 14)
      c.fillRect(0, h - 21, w, 6)
      c.fillStyle = ink
      c.fillRect(0, 46, w, 5)
      c.font = '22px "Lilita One", sans-serif'
      c.fillText('EQUIPIADA', 8, 23)
      c.font = 'bold 16px monospace'
      c.fillText(front ? 'A' : 'B', w - 23, 21)
      checker(c, w - 112, 7, 8, 9)
      c.fillRect(0, h - 11, w, 3)
      logo(c, 7, 61, 36)
      c.fillStyle = ink
      c.font = 'bold 13px monospace'
      c.fillText('C60', w - 35, 77)
    })
    box(2.32, .788, .027, ink, 0, .099, .245, body)
    box(.863, .507, .029, gray, 0, .099, .266, body)
    box(.71, .19, .019, primaryDark, 0, .099, .286, body)
    for (let i = -3; i <= 3; i++) box(.017, i === 0 ? .138 : .08, .023, paper, i * .09, .099, .301, body)
    for (const s of sides) {
      const x = s * .778
      disc(.356, .034, ink, x, .099, .267, body)
      const reel = new Group()
      reel.position.set(x, .099, .281)
      body.add(reel)
      wheels.push(reel)
      disc(.29, .047, paper, 0, 0, 0, reel, 18)
      disc(.213, .032, ink, 0, 0, .014, reel, 18)
      for (let i = 0; i < 6; i++) {
        const a = i * Math.PI / 3
        box(.108, .071, .022, paper, .185 * Math.cos(a), .185 * Math.sin(a), .033, reel).rotation.z = a
      }
      screw(s * 1.795, 1.065, side * .215)
      screw(s * 1.795, -1.065, side * .215)
      for (let i = 0; i < 5; i++) box(.098, .041, .024, primaryDark, s * 1.805, -.15 + .12 * i, .21, body)
    }
    const lip: Outline = [[-1, .18], [1, .18], [1.16, -.217], [-1.16, -.217]]
    place(bevel(lip, .099, .033), gray, 0, -.999, .239, body)
    for (const s of sides) {
      disc(.107, .02, ink, s * .812, -.999, .29, body)
      disc(.064, .023, putty, s * .812, -.999, .297, body)
      box(.093, .151, .02, ink, s * .529, -1.045, .29, body)
      if (front) box(.49, .081, .232, ink, s * 1.281, 1.25, 0, body)
    }
    for (let i = -2; i <= 2; i++) box(.043, .29, .018, ink, i * .119, -1.01, .294, body)
  }
  batch(group)
  return {
    group,
    update(time: number, _chapter: number, scroll: number) {
      wheels.forEach((reel, i) => {
        reel.rotation.z = (i < 2 ? -1 : 1) * (time * 1.8 + scroll * 9) * (i % 2 ? .89 : 1)
      })
    },
  }
}

export function makeObject(index: number) {
  return [cartridge, controller, cassette][index]()
}

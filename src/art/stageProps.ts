import { pigment } from './palette.ts'
import {
  BoxGeometry, BufferGeometry, Color, CylinderGeometry, ExtrudeGeometry,
  Float32BufferAttribute, Mesh, MeshStandardMaterial, Shape, Vector3,
} from 'three'

const black = pigment.black, chrome = 0xb3abc1, ivory = pigment.white, pink = 0xff3380
const acid = 0xe3ff39

// Bake rigid parts and their colors together. Each moving object needs one draw.
function part() {
  const vertices: number[] = [], colors: number[] = []
  const color = new Color(), v = new Vector3()
  function add(g: BufferGeometry, hex: number, x: number, y: number, z: number) {
    const { position } = g.attributes
    color.setHex(hex)
    const count = g.index ? g.index.count : position.count
    for (let i = 0; i < count; i++) {
      v.fromBufferAttribute(position, g.index ? g.index.getX(i) : i)
      vertices.push(x + v.x, y + v.y, z + v.z)
      colors.push(color.r, color.g, color.b)
    }
    g.dispose()
  }
  function box(c: number, x: number, y: number, z: number, w: number, h: number, d: number, angle = 0) {
    add(new BoxGeometry(w, h, d).rotateZ(angle), c, x, y, z)
  }
  function disk(c: number, x: number, y: number, z: number, radius: number, depth: number, upright = false) {
    const solid = new CylinderGeometry(radius, radius, depth, 16)
    add(upright ? solid : solid.rotateX(Math.PI / 2), c, x, y, z)
  }
  function plate(c: number, z: number, depth: number, points: number[][], bevel = 0) {
    const shape = new Shape()
    shape.moveTo(points[0][0], points[0][1])
    for (const [x, y] of points.slice(1)) shape.lineTo(x, y)
    shape.closePath()
    add(new ExtrudeGeometry(shape, { depth, bevelEnabled: !!bevel, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 1 }), c, 0, 0, z)
  }
  function bake() {
    const geometry = new BufferGeometry()
    geometry.setAttribute('position', new Float32BufferAttribute(vertices, 3))
    geometry.setAttribute('color', new Float32BufferAttribute(colors, 3))
    geometry.computeVertexNormals()
    return new Mesh(geometry, new MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: .67 }))
  }
  return { box, disk, plate, bake }
}

export function makeGuitar() {
  const { box, disk, plate, bake } = part()
  // Local origin at the bridge. The neck lies on +X, strings towards the lens.
  const shape = [[-116,82],[-30,62],[1,47],[26,52],[78,69],[64,47],[42,29],[48,11],
    [39,-17],[72,-38],[15,-38],[-82,-89],[-68,-25],[-76,16]]
  plate(black, -14, 17, shape, 6)
  plate(acid, 3, 6, shape, 2)
  plate(black, 12, 2, [[-91,68],[6,34],[53,49],[25,15],[38,-25],[-63,-61],[-31,-12]])
  plate(ivory, 15, 1, [[-78,57],[13,23],[40,40],[25,9],[-20,17]])
  plate(pink, 16, 2, [[-92,58],[-26,29],[-31,42],[10,25],[-21,50],[-18,37]])
  box(black, 136, 0, -1, 217, 32, 19)
  box(ivory, 139, 0, 10, 210, 29, 5)
  box(black, 139, 0, 13, 210, 24, 4)
  for (let i = 0; i < 14; i++) {
    const x = 48 + 7 * i + i * i * .55
    box(chrome, x, 0, 16, 1.7, 24, 1)
    if (i % 3 === 1) disk(ivory, x + 6, 0, 16, 3.3, 1)
  }
  const head = [[235,14],[258,24],[306,5],[283,-15],[241,-16]]
  plate(black, -9, 18, head, 4)
  plate(acid, 9, 3, head, 1)
  for (let i = 0; i < 6; i++) disk(chrome, 251 + i * 8, 24 - i * 3, 0, 5, 9)
  for (const x of [-34,-13,22]) box(x === -34 ? chrome : ivory, x, 0, 17, 10, 39, 5)
  for (const y of [-7,0,7]) box(chrome, 105, y, 21, 283, 1.8, 2)
  for (const x of [-37,-19]) disk(ivory, x, -30, 19, 6, 7)
  return bake()
}

export function makeCamera() {
  const { box, disk, bake } = part()
  box(black, 0, 0, 0, 210, 98, 53)
  box(ivory, 0, 28, 1, 211, 31, 54)
  box(pigment.primary, 0, -8, 26, 211, 41, 6)
  box(black, 25, 48, 0, 67, 25, 45)
  box(chrome, 25, 51, 9, 42, 13, 30)
  box(pigment.primaryDark, -67, 51, 0, 26, 12, 20)
  for (const [r, z, c] of [[54,34,black],[45,46,chrome],[37,51,black],[26,55,0x422f75]]) disk(c, 10, -5, z, r, 15)
  disk(ivory, 19, 6, 64, 9, 2)
  box(ivory, -69, 26, 30, 40, 20, 3)
  return bake()
}

export function makeSnare() {
  const { disk, box, bake } = part()
  disk(pigment.primary, 0, 0, 0, 118, 62, true)
  for (const y of [-32,32]) disk(black, 0, y, 0, 123, 13, true)
  for (let i = 0; i < 10; i++) {
    const a = i * Math.PI / 5
    box(chrome, 117 * Math.cos(a), 0, 117 * Math.sin(a), 11, 63, 10)
  }
  disk(ivory, 0, 40, 0, 114, 7, true)
  return bake()
}

export function makeStick() {
  const { disk, bake } = part()
  disk(0xf4ab5b, 0, 25, 0, 6, 143, true)
  disk(ivory, 0, 97, 0, 8, 13, true)
  return bake()
}

export function makePad() {
  const { plate, box, disk, bake } = part()
  const silhouette = [[-118,-36],[-101,30],[-83,49],[83,49],[101,30],[118,-36],
    [113,-55],[95,-62],[69,-56],[50,-26],[-50,-26],[-69,-56],[-95,-62],[-113,-55]]
  plate(black, -22, 29, silhouette, 7)
  plate(ivory, 11, 8, silhouette, 3)
  box(black, -61, 9, 23, 46, 16, 9)
  box(black, -61, 9, 23, 16, 46, 10)
  for (const d of [-1, 1]) {
    disk(pigment.primary, 64 + 17 * d, 9, 24, 9, 10)
    disk(black, 64, 9 + 17 * d, 24, 9, 10)
    box(black, d * 14, -2, 24, 18, 8, 5)
  }
  return bake()
}

export function makeFlash() {
  const { plate, bake } = part()
  const star = Array.from({ length: 16 }, (_, i) => {
    const radius = i % 2 ? 20 : i % 4 ? 47 : 78
    return [Math.cos(i * Math.PI / 8) * radius, Math.sin(i * Math.PI / 8) * radius]
  })
  plate(ivory, 0, 2, star)
  return bake()
}

import {
  BufferGeometry, CatmullRomCurve3, Color, Float32BufferAttribute, Group,
  Mesh, MeshStandardMaterial, TubeGeometry, Vector3,
} from 'three'

type Point = [number, number, number]
type Ring = Point[]
const red = 0xff3838, wine = 0xb51e2b, ink = 0x101010
const chalk = 0xf8f7f2, putty = 0xd5d1c4, rubber = 0x29272a

// Sections of the shoe last, running from toe to heel. Coordinates are in
// mascot pixels. Every row gives X, sole elevation, half width and upper height.
const last = [
  [0, 32, 3, 55], [6, 26, 35, 74], [13, 23, 55, 91], [24, 21, 68, 107],
  [39, 20, 75, 118], [57, 20, 77, 123], [68, 19, 76, 125], [72, 19, 75, 126],
  [95, 16, 67, 134], [113, 12, 60, 145], [122, 10, 57, 147], [132, 8, 55, 131],
  [147, 6, 55, 121], [167, 4, 58, 119], [186, 3, 58, 131], [199, 3, 52, 132],
  [209, 4, 39, 121], [215, 6, 26, 95], [219, 8, 3, 52],
]
const skin = [[0, .89], [.16, .927], [.515, .91], [.776, .79], [.93, .58], [1, .31]]

function section(x: number) {
  const i = last.findIndex(row => row[0] >= x)
  if (i <= 0) return last[i < 0 ? last.length - 1 : 0]
  const a = last[i - 1], b = last[i]
  return a.map((v, n) => v + (b[n] - v) * (x - a[0]) / (b[0] - a[0]))
}

function widthAt(x: number, y: number) {
  const [, base, width, top] = section(x)
  const h = (y - base - 26) / (top - base - 26)
  for (let i = 1; i < skin.length; i++) {
    const [low, a] = skin[i - 1], [high, b] = skin[i]
    if (h <= high) return width * (a + (b - a) * (h - low) / (high - low))
  }
  return width * .31
}

// All parts, including raised outsole grips, are baked into one draw per foot.
function buildShoe(front: boolean) {
  const vertices: number[] = []
  const colors: number[] = []
  const paint = new Color()
  function triangle(a: Point, b: Point, c: Point, color: number) {
    vertices.push(...a, ...b, ...c)
    paint.setHex(color)
    for (let i = 0; i < 3; i++) colors.push(paint.r, paint.g, paint.b)
  }
  function join(a: Ring, b: Ring, shades: number[]) {
    a.forEach((v, i) => {
      const n = (i + 1) % a.length
      const shade = shades[i % shades.length]
      triangle(v, b[i], b[n], shade)
      triangle(v, b[n], a[n], shade)
    })
  }
  function cap(points: Ring, shade: number, reverse = false) {
    const row = reverse ? [...points].reverse() : points
    for (let i = 2; i < row.length; i++) triangle(row[0], row[i - 1], row[i], shade)
  }
  function tube(path: Point[], r: number, shade: number, steps = path.length * 2) {
    const curve = new CatmullRomCurve3(path.map(p => new Vector3(...p)))
    const geometry = new TubeGeometry(curve, steps, r, 7)
    const index = geometry.index!
    const position = geometry.getAttribute('position')
    paint.setHex(shade)
    for (let i = 0; i < index.count; i++) {
      const n = index.getX(i)
      vertices.push(position.getX(n), position.getY(n), position.getZ(n))
      colors.push(paint.r, paint.g, paint.b)
    }
    geometry.dispose()
  }

  const soles: Ring[] = []
  const uppers: Ring[] = []
  for (const [x, base, w, top] of last) {
    const rim = [[0, .81], [2, .92], [6, .99], [16, 1], [19, 1], [25, .985], [29, .949]]
    const pair = (layers: number[][], lift: (h: number) => number): Ring => {
      const side: Ring = layers.map(([h, z]) => [x, lift(h), w * z])
      const far: Ring = side.map(([u, v, z]) => [u, v, -z])
      return [...side, ...far.reverse()]
    }
    const sole = pair(rim, h => base + h)
    const upper = pair(skin, h => base + 26 + h * (top - base - 26))
    const end = x <= 6 || x === 219
    if (soles.length) {
      const wall = [chalk, chalk, chalk, rubber, chalk, putty]
      join(soles.at(-1)!, sole, [...wall, putty, ...wall.reverse(), end ? chalk : ink])
      const canvas = x <= 68 ? chalk : x === 72 ? ink : x > 199 ? wine : red
      const panels = [x <= 68 ? putty : wine, canvas, canvas, canvas, canvas]
      join(uppers.at(-1)!, upper, [...panels, canvas, ...panels.reverse(), wine])
    } else {
      cap(sole, chalk)
      cap(upper, chalk)
    }
    soles.push(sole)
    uppers.push(upper)
  }
  cap(soles.at(-1)!, chalk, true)
  cap(uppers.at(-1)!, wine, true)

  // Zigzags follow both the width of the tread and its upturned toe.
  for (const x of [34, 52, 70, 88, 106, 124, 144, 161, 178, 194]) {
    const tread = x < 132 ? [6, -7, 4, -6, 6] : [5, -5, 5]
    const trace: Ring = tread.map((dx, i) => {
      const [u, base, w] = section(x + dx)
      return [u, base - 1.2, (1 - 2 * i / (tread.length - 1)) * .675 * w]
    })
    tube(trace, 2.55, chalk, tread.length - 1)
  }
  for (const side of [-1, 1]) {
    for (const x of [21, 30, 39, 162, 172, 182, 192]) {
      const mark: Ring = [0, 1].map(i => {
        const [u, base, w] = section(x + i * 4)
        return [u, base + 7 + 8 * i, side * w]
      })
      tube(mark, 1.66, ink, 1)
    }
    const seam: Ring = [123, 139, 160, 182, 199].map(x => {
      const y = section(x)[3] - 23
      return [x, y, side * widthAt(x, y)]
    })
    tube(seam, 2.38, ink)
  }

  // Two cords wrap over the tongue, with a dark welt under each cord.
  for (const start of [77, 103]) {
    const lace: Ring = []
    for (const n of [-4, -3, -2, -1, 0, 1, 2, 3, 4]) {
      const i = Math.abs(n)
      const [x, base, width, peak] = section(start + [0, 3, 9, 16, 24][i])
      const h = [1, .982, .89, .735, .478][i]
      const z = [0, .413, .68, .84, .93][i] * width * Math.sign(n)
      lace.push([x, base + 26 + (peak - base - 26) * h + 4, z])
    }
    tube(lace, 11.2, ink)
    tube(lace.map(([x, y, z]) => [x, y + 5.4, z * 1.086]), 9.27, chalk)
  }

  // Ankle collar and a striped sock, narrowing where the leg enters.
  const ankleX = front ? 139.48 : 154.5
  const ankleY = front ? 169 : 139
  let previous: Ring = []
  for (const [h, radius, shade] of [[103, 42, ink], [119, 44, red], [126, 41, ink],
    [129, 34, ink], [145, 31, chalk], [157, 29, red], [165, 28, chalk], [171, 24, chalk]]) {
    const y = front ? h : 103 + (h - 103) * .898
    const x = 157 + (ankleX - 157) * (h - 103) / 68
    const row: Ring = Array.from({ length: 12 }, (_, i) => {
      const a = i * Math.PI / 6
      return [x + radius * Math.cos(a), y, radius * Math.sin(a)]
    })
    if (previous.length) join(previous, row, [shade])
    previous = row
  }
  cap(previous, chalk, true)

  // The patch is a raised medallion, slightly bowed to meet the side panel.
  const cx = front ? 157 : 168, cy = front ? 64 : 73
  for (const side of [1, -1]) {
    function patch(radius: number, relief: number, shade: number, star = false) {
      const count = star ? 10 : 16
      const edge: Ring = Array.from({ length: count }, (_, i) => {
        const r = star && i % 2 === 1 ? radius * .49 : radius
        const a = Math.PI / 2 + i * 2 * Math.PI / count * side
        const x = cx + r * Math.cos(a), y = cy + r * Math.sin(a)
        return [x, y, (widthAt(x, y) + relief) * side]
      })
      const center: Point = [cx, cy, (widthAt(cx, cy) + relief + .9) * side]
      edge.forEach((v, n) => triangle(center, v, edge[(n + 1) % count], shade))
    }
    if (front) {
      patch(27, 2, ink, true)
      patch(21, 4, chalk, true)
    } else {
      patch(27, 2, ink)
      patch(24, 4, chalk)
      patch(22, 6, ink, true)
    }
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(vertices, 3))
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 3))
  geometry.translate(-ankleX, -ankleY, 0)
  geometry.computeVertexNormals()
  const shoe = new Mesh(geometry, new MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: .85 }))
  // The two SVG poses share one last. The leading foot exposes its sole and
  // the trailing foot is mirrored, foreshortened and pitched slightly down.
  if (!front) shoe.scale.set(-.8, .69, .71)
  shoe.rotation.set(front ? -.767 : .089, 0, -(front ? 24 : 32) * Math.PI / 180, 'ZXY')
  const pivot = new Group()
  pivot.add(shoe)
  return pivot
}

export function makeKicks() {
  return { front: buildShoe(true), back: buildShoe(false) }
}

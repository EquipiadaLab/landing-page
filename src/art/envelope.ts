import { brand } from './palette.ts'
import {
  CanvasTexture,
  CylinderGeometry,
  ExtrudeGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  NearestFilter,
  NearestMipmapLinearFilter,
  PlaneGeometry,
  SRGBColorSpace,
  Shape,
  Vector2,
} from 'three'

import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { logo } from './sticker'

const { primary, primaryDark, black: ink, white: paper } = brand
type Outline = [number, number][]

function cut(points: Outline, depth: number) {
  const outline = new Shape(points.map(([x, y]) => new Vector2(x, y)))
  const geo = new ExtrudeGeometry(outline, {
    depth, bevelEnabled: false, steps: 1, curveSegments: 1,
  })
  return geo.translate(0, 0, -depth / 2)
}

function print(w: number, h: number, paint: (c: CanvasRenderingContext2D) => void) {
  const sheet = document.createElement('canvas')
  sheet.width = Math.round(w * 100)
  sheet.height = Math.round(h * 100)
  paint(sheet.getContext('2d')!)
  const map = new CanvasTexture(sheet)
  map.colorSpace = SRGBColorSpace
  map.magFilter = NearestFilter
  map.minFilter = NearestMipmapLinearFilter
  return new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ map, alphaTest: .5 }))
}

// The front and back pockets, lining, note and seal occupy separate depth planes.
export function makeEnvelope() {
  const group = new Group()
  const letter = new Group()
  const seal = new Group()
  const inks = new Map<string, MeshStandardMaterial>()
  function stock(color: string) {
    if (!inks.has(color)) inks.set(color, new MeshStandardMaterial({ color, roughness: .87, flatShading: true }))
    return inks.get(color)!
  }
  function panel(outline: Outline, shade: string, z: number, d = .032, parent = group) {
    const mesh = new Mesh(cut(outline, d), stock(shade))
    mesh.position.z = z
    parent.add(mesh)
  }

  // Slightly swept-back flap and dark interior, visible around the moving card.
  const flap = new Group()
  flap.position.set(0, .15, -.178)
  flap.rotation.x = -.26
  group.add(flap)
  panel([[-2.34, 0], [-.18, 1.38], [.18, 1.38], [2.34, 0]], '#ded7c9', 0, .06, flap)
  panel([[-2.22, -.02], [-.139, 1.29], [.139, 1.29], [2.22, -.02]], primaryDark, .039, .02, flap)
  panel([[-2.34, .17], [2.34, .17], [2.34, -1.68], [-2.34, -1.68]], paper, -.188, .084)
  panel([[-2.3, .159], [2.3, .159], [2.3, -1.6], [-2.3, -1.6]], '#4b198d', -.132)
  const address = print(4.41, 1.64, c => {
    c.fillStyle = primary
    c.fillRect(348, 7, 74, 68)
    logo(c, 355, 11, 60)
    c.strokeStyle = ink
    c.lineWidth = 2
    for (let i = 0; i < 3; i++) {
      c.stroke(new Path2D('M271 36q25 -11 50 0t50 0'))
      c.translate(0, 7)
    }
    c.fillStyle = ink
    c.font = '27px "Lilita One", sans-serif'
    c.fillText('EQUIPIADA', 32, 62)
    c.fillRect(32, 76, 232, 5)
    c.fillRect(32, 93, 155, 5)
    for (let i = 0; i < 32; i++) c.fillRect(290 + i * 4, 100, i % 3 + 1, 29)
  })
  address.rotation.y = Math.PI
  address.position.set(0, -.756, -.234)
  group.add(address)

  const stationery: Outline = [[-1.8, -.99], [-1.8, .975], [-1.72, 1.055], [1.8, 1.055], [1.8, -.99]]
  panel(stationery, '#bfb6a5', -.052, .04, letter)
  panel(stationery, paper, -.009, .05, letter)
  const writing = print(3.5, 1.99, c => {
    c.fillStyle = ink
    c.fillRect(170, 35, 133, 10)
    c.fillRect(170, 54, 89, 10)
    c.fillStyle = '#9a9187'
    c.fillRect(170, 86, 148, 4)
    c.fillRect(170, 101, 120, 4)
    c.fillRect(170, 116, 131, 4)
    c.strokeStyle = primary
    c.lineWidth = 5
    c.stroke(new Path2D('M176 154q43 -41 23 -9t28 -3l-6 12q24 -14 50 -10'))
    c.fillStyle = primary
    c.fill(new Path2D('M10 47L22 28L15 27L32 7L23 23L32 24ZM126 113L146 80L139 109L153 107L130 139L138 116Z'))
  })
  writing.position.z = .024
  const grin = print(1.18, 1.18, c => logo(c, 0, 0, 118))
  grin.position.set(-.94, .277, .036)
  letter.add(writing, grin)
  // Place the note at the top of its arc for the initial orthographic bounds.
  letter.position.y = .9
  group.add(letter)

  for (const s of [-1, 1]) {
    panel([[2.3 * s, .15], [2.34 * s, .15], [2.34 * s, -1.69], [2.3 * s, -1.69]], '#e6dece', 0, .39)
    panel([[s * 2.34, .158], [s * 2.34, -1.7], [-.13 * s, -.98]], '#e1dcce', .182, .054)
    panel([[s * 2.34, -1.7], [s * .056, -.53], [s * .07, -.61]], '#9d9486', .222, .022)
  }
  panel([[-2.34, -1.7], [-.14, -.524], [.14, -.524], [2.34, -1.7]], paper, .249, .048)
  const stripes = []
  for (let i = 0; i < 13; i++) {
    stripes.push(cut([[0, 0], [.152, 0], [.246, .174], [.094, .174]], .012).translate(-2.24 + i * .352, -1.646, .282))
  }
  for (const s of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      stripes.push(cut([[0, 0], [0, .158], [.165, .245], [.165, .087]], .014).translate(s * 2.188 - .082, -1.285 + i * .326, .223))
    }
  }
  group.add(new Mesh(mergeGeometries(stripes), stock(primary)))

  // Faceted sealing wax with an embossed, pixel-cut heart.
  seal.position.set(0, -.744, .32)
  group.add(seal)
  const wax: Outline = Array.from({ length: 26 }, (_, i) => {
    const a = i * Math.PI / 13
    const radius = i % 2 ? .46 : .418
    return [Math.cos(a) * radius, Math.sin(a) * radius]
  })
  panel(wax, primaryDark, 0, .093, seal)
  panel(wax, primary, .043, .058, seal)
  for (const [radius, z, tint] of [[.354, .083, primaryDark], [.315, .098, primary]] as const) {
    const medallion = new Mesh(new CylinderGeometry(radius, radius, .03, 16).rotateX(Math.PI / 2), stock(tint))
    medallion.position.z = z
    seal.add(medallion)
  }
  const halfHeart: Outline = [[0, 1.5], [1, 1.5], [1, 2.5], [3, 2.5], [3, 1.5], [4, 1.5], [4, -.5],
    [3, -.5], [3, -1.5], [2, -1.5], [2, -2.5], [1, -2.5], [1, -3.5]]
  const heart: Outline = [...halfHeart, ...halfHeart.slice(1).reverse().map(([x, y]): [number, number] => [-x, y])]
  panel(heart.map(([x, y]) => [x * .053, y * .054 + .022]), paper, .132, .04, seal)

  let last = -1
  let changed = -1
  return {
    group,
    update(time: number, chapter: number, scroll: number) {
      if (chapter !== last) {
        if (last !== -1 && time > 0) changed = time
        last = chapter
      }
      const phase = Math.min(1, (time - changed) * 1.53)
      const hop = Math.sin(Math.PI * phase) ** 2
      const lift = Math.sin(Math.PI * scroll)
      letter.position.y = .14 + .322 * lift + .265 * hop + .036 * Math.sin(time * 1.9)
      letter.rotation.z = (scroll - .5) * .089 + .019 * Math.sin(time * 1.26)
      grin.rotation.z = .126 + .088 * Math.sin(time * 2.12) + .235 * hop * (chapter === 1 ? -1 : 1)
      grin.position.y = .277 + .059 * hop
      seal.rotation.z = -.07 + .14 * hop
    },
  }
}

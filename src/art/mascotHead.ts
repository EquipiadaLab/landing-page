import { brand } from './palette.ts'
import {
    BoxGeometry,
    CanvasTexture,
    CircleGeometry,
    ExtrudeGeometry,
    Group,
    Mesh,
    MeshBasicMaterial,
    MeshStandardMaterial,
    NearestFilter,
    PlaneGeometry,
    SRGBColorSpace,
    Shape,
} from 'three'

const { white: ivory, black: ink } = brand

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

export function buildHead() {
  const head = new Group()
  const panel = new MeshStandardMaterial({ color: 0x46454a, flatShading: true, roughness: .62 })
  const dark = new MeshStandardMaterial({ color: 0x131316, flatShading: true, roughness: .62 })
  const white = new MeshBasicMaterial({ color: ivory })
  const body = new Mesh(caseGeometry(112), panel)
  body.position.z = -16
  const trim = new Mesh(caseGeometry(4), white)
  trim.position.z = 44
  const front = new Mesh(caseGeometry(17), dark)
  front.position.z = 60
  const bumper = new Mesh(caseGeometry(8), dark)
  bumper.position.z = -72
  head.add(bumper, body, trim, front)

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
    ctx.stroke(new Path2D('M21 144C66 199 174 210 231 134M51 127Q42 151 56 172Q53 189 68 207M83 139Q75 162 87 183Q83 201 95 219M120 143V222M158 141Q165 163 155 184Q163 204 151 217M192 128Q203 147 192 170Q198 182 183 204'))
  })
  smile.position.z = 74.8
  head.add(smile)

  const eyes = new Group()
  eyes.position.set(0, 41, 76)
  const whites = decal(ctx => {
    ctx.fillStyle = ivory
    ctx.fill(new Path2D('M41 101C30 61 53 29 80 36C108 43 120 98 90 120Q68 103 41 101ZM135 120C110 108 116 34 151 24C185 14 203 57 194 96Q170 96 135 120Z'))
  })
  whites.position.y = -41
  const gaze = new Group()
  const pupil = new MeshBasicMaterial({ color: ink })
  const disk = new CircleGeometry(1, 22)
  for (const x of [-52, 30]) {
    const iris = new Mesh(disk, pupil)
    iris.scale.set(14.6, 20, 1)
    iris.position.set(x, 5, 1)
    const catchlight = new Mesh(disk, white)
    catchlight.scale.set(4.2, 5.2, 1)
    catchlight.position.set(x - 5, 12, 2)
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
    ctx.fillStyle = brand.primary
    ctx.fill(new Path2D('M65 75H85V65H115V75H135V65H165V75H185V115H175V125H165V135H155V145H145V155H135V165H115V155H105V145H95V135H85V125H75V115H65Z'))
    ctx.fillStyle = ivory
    ctx.fillRect(84, 82, 19, 12)
  })
  // The bevel ends at -82. Keep the print above it, even at grazing angles.
  back.position.z = -82.8
  back.rotation.y = Math.PI
  head.add(back)

  // A short polished edge and the power LED catch the light as the shell turns.
  for (const side of [-1, 1]) {
    const gleam = new Mesh(new BoxGeometry(2, 4, 34), white)
    gleam.position.set(side * 131, 77, 10)
    const led = new Mesh(new BoxGeometry(3, 8, 8), new MeshBasicMaterial({ color: brand.primary }))
    led.position.set(side * 131, 59, 23)
    head.add(gleam, led)
  }
  return { head, gaze, eyes, shades }
}

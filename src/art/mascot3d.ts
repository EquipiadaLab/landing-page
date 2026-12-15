import {
  BoxGeometry, CanvasTexture, CatmullRomCurve3, CircleGeometry, ExtrudeGeometry,
  Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, NearestFilter,
  PlaneGeometry, Shape, SRGBColorSpace, TubeGeometry, Vector3, AmbientLight, DirectionalLight,
  OrthographicCamera, Scene, Texture, WebGLRenderer, type Material, type BufferGeometry,
} from 'three'
import { makeHands } from './hands3d'
import { makeJourneyProps } from './journeyProps'
import { createLocomotion } from './locomotion'
import { makeKicks } from './kicks3d'
import { pixelFinish } from './psx'

const ivory = '#f8f7f2'
const ink = '#101010'
const rad = Math.PI / 180
const tau = 2 * Math.PI
const ease = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

export type Act = 'projetos' | 'processo' | 'bastidores' | 'historia' | 'equipe' | 'guia' | 'contato'
export interface PerformancePose {
  act: Act
  weight: number
  progress: number
  reaction: number
  direction: number
  travel: number
  leg: Act
  phase: number
  lateral: number
  jump: number
  writing: boolean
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
  const step = createLocomotion()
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
    // The rubber hose needs to bend at the elbow/knee, independently of
    // the shoulder/hip. Keep the first ring fixed and the last on the glove.
    const pos = hose.attributes.position
    const rest = pos.array.slice()
    const tip = path[path.length - 1]
    let bent = false
    function flex(dx: number, dy: number, dz: number, bow: number) {
      const moving = Math.abs(dx) + Math.abs(dy) + Math.abs(dz) + Math.abs(bow) > .03
      if (!moving && !bent) return
      bent = moving
      end.position.set(tip.x + dx, tip.y + dy, tip.z + dz)
      for (let row = 0; row <= 13; row++) {
        const t = row / 13
        const pull = t * t * (3 - 2 * t)
        const bend = bow * Math.sin(Math.PI * t)
        for (let i = row * 9; i < (row + 1) * 9; i++) {
          pos.setXYZ(i, rest[3*i] + dx * pull + bend, rest[3*i+1] + dy * pull, rest[3*i+2] + dz * pull - bend * .4)
        }
      }
      pos.needsUpdate = true
      hose.computeVertexNormals()
    }
    return Object.assign(joint, { flex })
  }
  const left = limb(fist, [235,229,0], [184,220,15], [143,250,55], [127,327,80])
  const right = limb(rock, [451,294,-18], [523,309,-13], [556,284,9], [559,227,34])
  const leading = limb(front, [318,333,5], [262,391,32], [252,431,57], [267,469,83])
  const trailing = limb(back, [394,333,-7], [415,407,-30], [458,452,-52], [526,435,-75])
  head.position.copy(fromDrawing([349, 245, 9]))
  group.add(head)

  let attention = 0
  let previousTime = -1
  function perform(time: number, cue: PerformancePose) {
    const { act, weight: w, progress, reaction, direction, travel, writing } = cue
    // Follow the same arc backwards. Keep the silhouette tucked at the
    // midpoint, where we change the destination and both poses have faded.
    group.rotation.x -= .14 * travel
    group.rotation.y += .38 * travel
    left.rotation.z -= .39 * travel
    leading.rotation.z -= .24 * travel
    trailing.rotation.z += .19 * travel

    // A short wind-up followed by a longer release. The shutter opens on
    // the same beat as the raised fist, about 220 ms into a 750 ms reaction.
    const pulse = Math.sin(Math.PI * (1 - reaction ** 2))
    const rockBeat = Math.sin(time * 2.3)
    switch (act) {
      case 'projetos': {
        const stride = Math.sin(progress * tau * 2)
        group.position.y += w * 25 * pulse
        group.rotation.z -= w * (.06 * stride + .13 * pulse * direction)
        head.rotation.x += w * (.21 + .13 * pulse)
        gaze.position.y -= 5 * w
        leading.rotation.z -= w * (.13 * stride + .39 * pulse)
        trailing.rotation.z += w * (.15 * stride + .23 * pulse)
        left.rotation.z -= w * (.28 + .54 * pulse)
        right.rotation.z -= w * .25 * pulse
        break
      }
      case 'processo': {
        // Trace a circle with the fist, as if winding the turning model.
        const crank = tau * (progress - direction * reaction) + .65 * rockBeat
        const reach = Math.cos(crank)
        left.rotation.z += w * (-.61 + .42 * reach)
        left.rotation.x = w * .45 * Math.sin(crank)
        fist.rotation.z = w * (.38 - .65 * reach)
        fist.rotation.y += w * .45 * Math.sin(crank)
        group.rotation.y += w * (.19 * reach + .14)
        group.rotation.z += w * (.16 * Math.sin(crank) - .08)
        right.rotation.z += w * (.36 * Math.sin(crank) + .12)
        head.rotation.z -= w * (.1 * reach + .05 * rockBeat)
        trailing.rotation.z -= w * (.15 + .11 * pulse)
        break
      }
      case 'bastidores': {
        // Peek around the edge of the drawing board, chin over the glove.
        const lean = .06 + .14 * progress + .08 * pulse + .05 * rockBeat
        group.rotation.z += w * direction * lean
        head.rotation.z += w * direction * (.15 + .13 * pulse)
        head.rotation.y += w * (.18 + direction * .17)
        left.rotation.y = w * (.48 + .18 * pulse)
        left.rotation.z += w * .22
        right.rotation.z -= w * .16
        rock.rotation.z -= w * .11
        leading.rotation.z -= w * .24 * rockBeat
        trailing.rotation.z += w * .29 * rockBeat
        eyes.scale.y *= 1 + w * .08 * pulse
        break
      }
      case 'historia': {
        const victory = ease(.55, 1, progress)
        const cheer = victory * (.79 + .21 * pulse)
        const hop = Math.max(0, Math.sin(time * 4.15)) ** 2 * victory
        left.rotation.z -= w * (.26 + 1.45 * cheer)
        fist.rotation.z = w * .38 * cheer
        right.rotation.z += w * .19 * cheer
        rock.rotation.z -= w * .13 * cheer
        head.rotation.x += w * (.13 - .32 * cheer)
        head.rotation.z += w * (.12 + .17 * pulse)
        leading.rotation.z -= w * .24 * cheer
        right.rotation.z += w * hop * .38
        trailing.rotation.z += w * hop * .6
        group.position.y += w * (pulse * (12 + 16 * victory) + hop * 53)
        group.rotation.z += w * (.12 * rockBeat + hop * .09)
        break
      }
      case 'equipe':
        group.rotation.y += w * (.24 + .22 * pulse)
        group.rotation.z -= w * direction * (.06 + .18 * pulse)
        left.rotation.z += w * (.14 - .74 * pulse + .12 * rockBeat - left.rotation.z)
        left.rotation.y = w * (.3 + .15 * pulse)
        fist.rotation.y *= 1 - w
        fist.rotation.z = (-.12 + .67 * pulse) * w
        group.position.y += w * (35 * pulse + 8 * rockBeat)
        right.rotation.z += w * (.33 * rockBeat - .31 * pulse)
        head.rotation.z += w * (.18 - .18 * pulse)
        trailing.rotation.z += w * (.09 + .25 * pulse)
        rock.rotation.z += w * .18 * pulse
        break
      case 'guia':
        left.rotation.z += w * (-.25 - .78 * pulse - left.rotation.z)
        left.rotation.y = w * .09
        fist.rotation.z = w * (.25 + .78 * pulse)
        fist.rotation.y *= 1 - w
        group.rotation.z -= w * (.045 + .08 * pulse)
        head.rotation.x -= w * (.04 + .23 * pulse)
        group.rotation.y += w * (.18 * rockBeat - .17 * pulse)
        right.rotation.z += w * (.31 * rockBeat + .42 * pulse)
        gaze.position.y += w * 9 * pulse
        leading.rotation.z += w * .22 * pulse
        trailing.rotation.z -= w * .21 * pulse
        break
      case 'contato': {
        // Ease from greeting to reading when the message field gains focus.
        const dt = previousTime < 0 || time === 0 ? 1 : time - previousTime
        attention += (Number(writing) - attention) * (1 - Math.exp(-dt * 10))
        previousTime = time
        const wave = (1 - attention) * (.6 + .4 * Math.max(pulse, 1 - progress))
        const swing = Math.sin(time * 7.7) * wave
        right.rotation.z += w * (.1 * wave + .25 * swing)
        rock.rotation.z += w * (.46 * swing - .15 * wave - rock.rotation.z)
        left.rotation.z += w * (-.1 - .21 * attention - left.rotation.z)
        left.rotation.y = w * .12
        fist.rotation.z = w * (.1 + .21 * attention)
        head.rotation.x += w * attention * (.21 + .08 * rockBeat)
        head.rotation.z += w * (.11 * wave - .17 * attention)
        gaze.position.x += w * attention * 5 * rockBeat
        break
      }
    }
  }

  function move(time: number, t: number, cue?: PerformancePose) {
    const phase = cue?.phase ?? ease(.22, 1, t)
    const m = step(time, cue?.leg ?? 'estudio', phase, cue?.lateral ?? -Math.sin(phase * Math.PI), cue?.jump ?? 0)
    const { stride, reach, power, heading, speed, compression, tuck, glide, airborne } = m
    const active = ease(.23, .48, t)
    const rest = active * (1 - power) * (cue?.writing ? .26 : 1)
    const bounce = Math.sin(time * 3.6) * rest
    const rockStep = Math.sin(time * 1.8) * rest
    const squash = .16 * compression + .035 * bounce - .06 * airborne
    group.scale.set(1 + squash * .48, 1 - squash, 1 + squash * .42)
    group.rotation.x += m.pitch
    group.rotation.y += m.yaw
    group.rotation.z += m.roll + rockStep * .06
    group.position.y += m.hop + 13 * bounce
    head.rotation.x += .15 * reach + .14 * compression + .085 * bounce
    head.rotation.y += .21 * heading + .09 * rockStep
    head.rotation.z += .10 * stride - .1 * rockStep
    gaze.position.x += 6 * heading
    gaze.position.y -= 6 * speed

    // Opposite arm/leg pairs drive the run. The sole rolls onto its toe
    // on impact, then comes forward as the other knee folds.
    leading.rotation.x = -.61 * stride + .23 * tuck
    trailing.rotation.x = .69 * stride + .3 * glide
    leading.rotation.z += -.42 * reach - .38 * tuck + .22 * compression + .10 * rockStep
    trailing.rotation.z += .38 * reach + .27 * tuck - .17 * compression - .11 * rockStep
    front.rotation.x += -.47 * stride + .22 * compression
    back.rotation.z = .5 * stride + .3 * glide + .14 * bounce
    leading.flex(-39 * reach, 62 * Math.max(0, stride) + 79 * tuck, 62 * stride, -32 * power)
    trailing.flex(27 * reach, 65 * Math.max(0, -stride) + 65 * tuck, -46 * stride, 26 * power)
    left.rotation.x += .48 * stride
    left.rotation.z += .64 * stride - .55 * glide - .32 * tuck - .12 * bounce
    right.rotation.x = -.52 * stride
    right.rotation.z += -.49 * stride - .33 * glide + .10 * bounce
    fist.rotation.z += .4 * reach
    rock.rotation.x = .38 * reach
    left.flex(32 * tuck - 28 * glide, 44 * reach + 46 * tuck, 40 * stride, -18 * power)
    right.flex(24 * reach - 44 * tuck, -37 * reach - 45 * tuck, -52 * stride, 22 * power)
  }

  function pose(time: number, t: number, x: number, y: number, rockstar: boolean, cue?: PerformancePose) {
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
    left.rotation.set(0, 0, .11 * beat + .13 * fly)
    fist.rotation.set(0, beat * .12, 0)
    leading.rotation.z = -.055 * beat + .21 * fly
    front.rotation.x = .09 * beat + .12 * fly
    trailing.rotation.z = .058 * beat - .16 * fly
    back.rotation.y = .1 * beat
    if (cue) perform(time, cue)
    move(time, t, cue)
  }
  pose(0, 0, 0, 0, false)
  return { group, pose, fist }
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
  // Match the extra 20% on each edge to the canvas inset in style.css.
  renderer.setSize(504, 462, false)
  const scene = new Scene()
  const camera = new OrthographicCamera(-504, 504, 462, -462, 1, 1800)
  camera.position.z = 900
  const key = new DirectionalLight(0xfffcf5, 2.55)
  key.position.set(-4, 6, 5)
  const rim = new DirectionalLight(0xffb7ac, 2.6)
  rim.position.set(4, 2, -3)
  const actor = makeMascot()
  const updateProps = makeJourneyProps(actor.fist)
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
    draw(time: number, t: number, x: number, y: number, shades: boolean, cue?: PerformancePose) {
      actor.pose(time, t, x, y, shades, cue)
      updateProps(time, cue)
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

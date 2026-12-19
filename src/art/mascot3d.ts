import { pigment } from './palette.ts'
import {
  Group, Mesh, AmbientLight, DirectionalLight, OrthographicCamera, Scene,
  Texture, WebGLRenderer, type Material, type BufferGeometry,
} from 'three'
import { makeHands } from './hands3d.ts'
import { makeKicks } from './kicks3d.ts'
import { buildHead } from './mascotHead.ts'
import { makeChain } from './mascotRig.ts'
import { mascotRaster, pixelFinish } from './psx.ts'
import { makeGuitar } from './stageProps.ts'
import { bandBeat } from '../rockstar/band.ts'
import { poseSolo, type Change } from '../rockstar/solo.ts'

interface Pose {
  x?: number
  y?: number
  salute?: number
  scroll?: number
  shades?: boolean
  concert?: boolean
  display?: boolean
  bind?: number
}

export function makeMascot(face = buildHead(), instrument = true) {
  const group = new Group()
  const body = new Group()
  body.position.y = 95
  group.add(body)
  const { head, gaze, eyes, shades } = face
  const hands = makeHands()
  const { front, back } = makeKicks()
  const left = makeChain('left', -1, true, hands.fist)
  const right = makeChain('right', 1, true, hands.rock)
  const leading = makeChain('left', -1, false, front)
  const trailing = makeChain('right', 1, false, back)
  const limbs = [left, right, leading, trailing]
  body.add(head, ...limbs.map(link => link.shoulder))
  const guitar = instrument ? makeGuitar() : null
  if (guitar) body.add(guitar)

  function pose(time: number, {
    x = 0, y = 0, salute = 0, scroll = 0, shades: rockstar = false, display = false, bind = 0, concert = false,
  }: Pose = {}) {
    const active = 1 - bind
    const beat = Math.sin(time * 1.72)
    const follow = Math.sin(time * 1.72 - .88)
    const blink = Math.max(0, Math.cos(time * 1.47 + 2.9)) ** 270
    const lift = salute * (1 - scroll)
    // Lead with the elbow, then open the fingers and let the wrist settle.
    const flick = lift * lift * (3 - 2 * lift)
    const windup = Math.sin(lift * Math.PI)
    const kick = Number(display)

    // Keep the character in the print. The eyes lead the nod towards the console.
    group.position.set(display ? 0 : -15 + 3 * x, 6 * beat + 5 * lift - 8 * scroll, 0).multiplyScalar(active)
    group.rotation.z = active * (.019 * follow - .03 * lift)
    head.rotation.set(
      (.045 + .18 * y + .1 * scroll) * active,
      (-.21 + .2 * x) * active,
      (.158 + .024 * beat - .048 * x - .036 * lift) * active, 'ZXY',
    )
    gaze.position.set(x * 11, -y * 7 - 3 * scroll, 0).multiplyScalar(active)
    eyes.scale.y = 1 - .96 * blink * active
    eyes.visible = !rockstar
    shades.visible = rockstar

    // Opposing arcs give the raised hand space beside the screen. All rotation
    // is at the wrist, keeping the sleeve inside the rolled cuff.
    hands.pose(active, flick, concert ? 0 : 1)
    // Brace the hanging glove just above the ribbon as the head dips.
    left.target.set(-153 + 4 * follow + 4 * x, -78 + 5 * beat - 5 * y + 7 * lift + 8 * scroll, 51 + 11 * x)
    right.target.set(181 + 3 * beat - 2 * lift, 10 - 4 * follow + 23 * flick - 5 * windup - 5 * y - 11 * scroll, 41 + 9 * lift)
    left.rotation.set(Math.PI - .34, .24 + .09 * x, .27 + .065 * follow - .08 * lift, 'ZXY')
    right.rotation.set(-.08 + .06 * y, -.03 + .09 * x, -.072 + .024 * follow + .12 * flick - .05 * windup, 'ZXY')

    // Only the rotatable model shows the full stride. The close-up keeps both
    // shoes below the marquee at every phase of the breathing cycle.
    leading.target.set(-70 - 30 * kick, -246 + 42 * kick + 6 * follow, 73 * kick)
    trailing.target.set(73 + 53 * kick, -244 + 53 * kick - 6 * follow, -47 * kick)
    leading.rotation.set(-.65 * kick, 1 - .58 * kick, -.35 * kick, 'ZXY')
    trailing.rotation.set(.17 * kick, -.93 + .58 * kick, -.36 * kick, 'ZXY')
    if (guitar) guitar.visible = concert && active > .02
    if (concert && guitar) {
      const pulse = (time === 0 ? 0 : bandBeat(time)) * Math.PI
      const swing = Math.sin(pulse * 2 - .7)
      const accent = Math.sin(pulse * 2 - .27) * (.68 + .32 * lift)
      const lick = Math.sin(pulse * .5)
      const angle = .55 + .048 * lick + .11 * lift
      group.position.x += active * (12 + 5 * lick)
      group.position.y += active * (17 - 5 * accent)
      head.rotation.x += .11 * accent * active
      head.rotation.z += (-.05 + .061 * Math.sin(pulse)) * active
      guitar.position.set(-57, -134 - 4 * swing, 98)
      guitar.rotation.set(-.055, -.028, angle, 'ZXY')
      guitar.scale.setScalar(1 - bind * bind)
      // The fretting glove follows the neck. The other makes a wider
      // downstroke after each nod, with a smaller recovery on the upstroke.
      const fret = 196 + 11 * lick
      right.target.set(-43 + fret * Math.cos(angle), -176 + fret * Math.sin(angle) - 4 * swing, 108)
      right.rotation.set(.28, Math.PI - .28, angle - .2, 'ZXY')
      left.target.set(-110 + swing * 14, -82 - swing * (16 + 6 * lift), 132)
      left.rotation.set(Math.PI - .25, .16, .72 - .21 * swing, 'ZXY')
    }
    for (const limb of limbs) limb.solve(bind, head.quaternion)
  }
  pose(0, { bind: 1 })
  return { group, pose, rig: { body, face, hands, left, right, leading, trailing, limbs, guitar } }
}

// Share the rig with the turntable. Start in the widest pose for its framing pass.
export function makeDisplayMascot() {
  const model = makeMascot()
  const group = new Group()
  group.scale.setScalar(.006)
  group.add(model.group)
  let bind = 0, last = 0
  return {
    group,
    update(time: number, chapter: number, scroll: number) {
      const delta = Math.min(.06, time - last) * 1.38
      last = time
      const target = chapter === 1 ? 1 : 0
      bind = time ? bind + Math.sign(target - bind) * Math.min(delta, Math.abs(target - bind)) : target
      const blend = bind * bind * (3 - 2 * bind)
      const rock = document.documentElement.hasAttribute('data-rockstar')
      model.pose(time, { display: true, y: .45 - scroll, bind: blend, shades: rock, concert: rock })
      model.group.scale.setScalar(1.25 - .25 * blend)
    },
  }
}

export function mountActor(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, powerPreference: 'low-power' })
  const renderer = gl && new WebGLRenderer({ canvas, context: gl, alpha: true, antialias: false })
  renderer?.setSize(mascotRaster.width, mascotRaster.height, false)
  const scene = new Scene()
  const camera = new OrthographicCamera(-504, 504, 462, -462, 1, 1800)
  camera.position.set(0, 105, 900)
  camera.zoom = 1.6
  camera.updateProjectionMatrix()
  const key = new DirectionalLight(0xfffcf5, 2.55)
  key.position.set(-4, 6, 5)
  const rim = new DirectionalLight(pigment.rim, 2.6)
  rim.position.set(4, 2, -3)
  const actor = makeMascot()
  const ambient = new AmbientLight(0xfffbf4, 1.64)
  scene.add(actor.group, key, rim, ambient)
  const materials = new Set<Material>()
  const shapes = new Set<BufferGeometry>()
  actor.group.traverse(part => {
    if (!(part instanceof Mesh)) return
    shapes.add(part.geometry)
    for (const mat of [part.material].flat()) materials.add(mat)
  })
  materials.forEach(pixelFinish)
  return {
    live: !!renderer,
    async poster(output: HTMLCanvasElement, shades: boolean) {
      const { paintPoster } = await import('./poster')
      actor.pose(0, { shades, concert: shades })
      paintPoster(output, actor.group, camera)
    },
    draw(time: number, pose: Pose) {
      actor.pose(time, { ...pose, concert: pose.shades })
      renderer?.render(scene, camera)
    },
    solo(change: Change, progress: number, print?: typeof import('./poster.ts').paintPoster) {
      const cue = poseSolo(actor.rig, change, progress)
      if (!cue) return
      const { strike, wind, up } = cue
      camera.position.y = -6 + 26 * up
      camera.zoom = 1.51 - .11 * wind + .095 * strike
      camera.updateProjectionMatrix()
      key.position.set(-4 + 7 * progress, 6, 5)
      key.intensity = 2.3 + 1.5 * strike
      ambient.intensity = 1.35 + .28 * up
      rim.color.setHex(change === 'enter' ? 0xff4fc3 : pigment.primary)
      rim.intensity = 3.2 + 2.5 * wind
      print?.(canvas, actor.group, camera)
      renderer?.render(scene, camera)
    },
    dispose() {
      materials.forEach(material => {
        if ('map' in material && material.map instanceof Texture) material.map.dispose()
        material.dispose()
      })
      shapes.forEach(shape => shape.dispose())
      renderer?.dispose()
    },
  }
}

import {
  Group, Mesh, AmbientLight, DirectionalLight, OrthographicCamera, Scene,
  Texture, WebGLRenderer, type Material, type BufferGeometry,
} from 'three'
import { makeHands } from './hands3d'
import { makeJourneyProps } from './journeyProps'
import { createLocomotion } from './locomotion'
import { makeKicks } from './kicks3d'
import { buildHead } from './mascotHead'
import { makeChain } from './mascotRig'
import { mix, smooth } from './journeyPath'
import { mascotRaster, pixelFinish } from './psx'

const tau = 2 * Math.PI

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

export function makeMascot() {
  const group = new Group()
  const body = new Group()
  body.position.y = 95
  group.add(body)
  const step = createLocomotion()
  const { head, gaze, eyes, shades } = buildHead()
  const { fist, rock } = makeHands()
  const { front, back } = makeKicks()
  const left = makeChain('left', -1, true, fist)
  const right = makeChain('right', 1, true, rock)
  const leading = makeChain('left', -1, false, front)
  const trailing = makeChain('right', 1, false, back)
  const limbs = [left, right, leading, trailing]
  body.add(head, ...limbs.map(link => link.shoulder))
  let attention = 0, previousTime = 0

  // All acting cues are offsets from the same four control points. Props are
  // attached to the moving wrist and follow it even when the elbow folds.
  function perform(time: number, cue: PerformancePose) {
    const { act, weight: w, progress, reaction, direction, writing } = cue
    const pulse = Math.sin(Math.PI * (1 - reaction ** 2))
    const beat = Math.sin(time * 2.3)
    const reach = left.target
    const wave = right.target
    switch (act) {
      case 'projetos': {
        const stride = Math.sin(progress * tau * 2)
        group.position.y += w * 22 * pulse
        group.rotation.z -= w * (.06 * stride + .12 * pulse * direction)
        head.rotation.x += w * (.15 + .11 * pulse)
        gaze.position.y -= 3 * w
        leading.target.y += w * (14 * stride + 36 * pulse)
        trailing.target.x += w * (12 * stride + 24 * pulse)
        reach.y -= w * (22 - 40 * pulse)
        right.rotation.z -= w * .25 * pulse
        break
      }
      case 'processo': {
        const crank = tau * (progress - direction * reaction) + .65 * beat
        reach.x += w * (15 + 37 * Math.cos(crank))
        reach.y += w * (30 + 54 * Math.sin(crank))
        reach.z += w * 44
        left.rotation.z += w * (.38 - .55 * Math.cos(crank))
        group.rotation.y += w * (.16 * Math.cos(crank) + .12)
        group.rotation.z += w * (.11 * Math.sin(crank) - .08)
        wave.y += w * 23 * Math.cos(crank)
        head.rotation.z -= w * (.1 * Math.cos(crank) + .05 * beat)
        break
      }
      case 'bastidores': {
        const lean = .06 + .12 * progress + .08 * pulse + .05 * beat
        group.rotation.z += w * direction * lean
        head.rotation.z += w * direction * (.09 + .09 * pulse)
        head.rotation.y += w * (.18 + direction * .17)
        reach.x += w * 91
        reach.y -= w * 22
        reach.z += w * 36
        left.rotation.z += w * .6
        leading.target.z -= w * 34 * beat
        trailing.target.z += w * 46 * beat
        break
      }
      case 'historia': {
        const victory = smooth((progress - .55) / .45)
        const cheer = victory * (.86 + .14 * pulse)
        const hop = Math.max(0, Math.sin(time * 3.5)) ** 2 * victory
        reach.y += w * (156 * cheer + 24 * hop)
        reach.x -= w * 22 * cheer
        left.rotation.z -= w * 2.84 * cheer
        wave.y += w * (51 * cheer + 25 * hop)
        right.rotation.z += w * .14 * cheer
        head.rotation.x += w * (.12 - .29 * cheer)
        head.rotation.z += w * (.11 + .12 * pulse)
        trailing.target.y += w * hop * 52
        group.position.y += w * (pulse * (12 + 16 * victory) + hop * 45)
        group.rotation.z += w * (.09 * beat + hop * .08)
        break
      }
      case 'equipe':
        group.rotation.y += w * (.18 + .16 * pulse)
        group.rotation.z -= w * direction * (.04 + .12 * pulse)
        reach.x += w * (35 + 55 * pulse)
        reach.y += w * (21 + 63 * pulse)
        reach.z += w * (39 + 27 * pulse)
        left.rotation.z *= 1 - w
        group.position.y += w * (27 * pulse + 7 * beat)
        wave.y += w * (17 * beat - 34 * pulse)
        head.rotation.z += w * (.16 - .16 * pulse)
        trailing.target.y += w * 23 * pulse
        break
      case 'guia':
        reach.y += w * (34 + 73 * pulse)
        reach.z += w * 25
        left.rotation.z *= 1 - w
        group.rotation.z -= w * (.045 + .08 * pulse)
        head.rotation.x -= w * (.04 + .23 * pulse)
        group.rotation.y += w * (.16 * beat - .17 * pulse)
        right.rotation.z += w * (.22 * beat + .35 * pulse)
        gaze.position.y += w * 6 * pulse
        break
      case 'contato': {
        attention += (Number(writing) - attention) * (1 - Math.exp(-(time - previousTime) * 8))
        const hello = (1 - attention) * (.6 + .4 * Math.max(pulse, 1 - progress))
        const swing = Math.sin(time * 5.5) * hello
        wave.y += w * (27 * hello + 14 * swing)
        right.rotation.z += w * (.43 * swing - .15 * hello)
        reach.y += w * (14 + 41 * attention)
        reach.x += w * 54 * attention
        reach.z += w * 35
        left.rotation.z *= 1 - w
        head.rotation.x += w * attention * (.14 + .06 * beat)
        head.rotation.z += w * (.09 * hello - .14 * attention)
        gaze.position.x += w * attention * 4 * beat
        break
      }
    }
  }

  function pose(time: number, t: number, x: number, y: number, rockstar: boolean, cue?: PerformancePose, hover = 0, bind = 0) {
    const hero = 1 - smooth(t / .56)
    const phase = cue?.phase ?? smooth((t - .06) / .92)
    const fly = Math.sin(phase * Math.PI)
    const m = step(time, cue?.leg ?? 'estudio', phase, cue?.lateral ?? 0, cue?.jump ?? 0)
    const { stride, reach, power, heading, compression, tuck, glide } = m
    const active = 1 - bind
    const rest = (1 - power) * (cue?.writing ? .26 : 1)
    const beat = Math.sin(time * 1.75) * rest
    const swing = Math.sin(time * 1.75 - .9) * rest
    const salute = hero * hover
    const travel = cue?.travel ?? fly
    const blink = Math.pow(Math.max(0, Math.cos(time * 1.47 + 2.9)), 270)
    const float = hero * Math.sin(time * 1.42) * rest
    group.position.set(hero * (-10 + 5 * x) + 3 * float,
      6 * beat * (1 - hero) + 10 * float + m.hop + 5 * salute, 0)
    group.rotation.set(m.pitch - .09 * travel, m.yaw + .08 * x + .12 * travel,
      m.roll + .023 * swing - .05 * fly, 'YXZ')
    head.rotation.set(.045 + (.095 + .135 * hero) * y + .055 * reach + .07 * compression,
      -.21 + (.08 + .21 * hero) * x + .11 * heading,
      .073 + .065 * hero + .026 * beat - .063 * x + .04 * stride - .06 * salute, 'ZXY')
    gaze.position.set(x * 11 + 3 * heading, -y * 7 - 3 * m.speed, 0)
    eyes.scale.y = 1 - .96 * blink * active
    eyes.visible = !rockstar
    shades.visible = rockstar

    fist.scale.setScalar(mix(.9 - .24 * hero, .75, bind))
    rock.scale.setScalar(mix(.88 - .26 * hero, .75, bind))
    // The gloves lead the gesture and settle a little after the torso.
    left.target.set(-188 + 33 * hero + 7 * swing + 25 * tuck - 22 * glide,
      -78 - 20 * hero + 7 * beat + 36 * reach + 29 * tuck - 9 * hero * y,
      76 + (42 * x - 22) * hero + 16 * salute - 57 * stride)
    right.target.set(195 - 39 * hero + 4 * beat - 7 * hero * x + 16 * reach,
      -15 - 14 * hero - 8 * swing + 40 * salute - 16 * hero * y - 30 * reach - 28 * glide,
      72 + 45 * hero + 14 * salute + 55 * stride)
    left.rotation.set(.16 * stride, .17 * swing + .2 * x, -.18 + .14 * beat - .31 * reach + .11 * hero * x)
    right.rotation.set(-.11 * beat - .22 * reach, .17 * x,
      .09 + .2 * hero + .075 * swing - .18 * glide + salute * (.06 + .12 * Math.sin(time * 4.4)))

    // Legs counter the arms. The supporting foot rolls and bends at the
    // ankle while the free foot clears the ground, without scaling the body.
    const kick = (1 - hero) * (1 - .57 * power)
    leading.target.set(-70 - 30 * kick - 25 * reach, -246 + 42 * kick + 27 * compression
      + 49 * Math.max(0, stride) + 47 * tuck + 7 * swing, 73 * kick + 86 * stride)
    trailing.target.set(73 + 53 * kick + 28 * reach, -244 + 53 * kick + 27 * compression
      + 45 * Math.max(0, -stride) + 44 * tuck - 7 * swing, -47 * kick - 84 * stride)
    leading.rotation.set(-.65 * kick - .5 * stride, 1 - .58 * kick, -.35 * kick + .18 * reach, 'ZXY')
    trailing.rotation.set(.17 * kick + .4 * stride, -.93 + .58 * kick, -.36 * kick - .24 * reach, 'ZXY')
    if (cue) perform(time, cue)
    previousTime = time

    if (bind) {
      group.position.multiplyScalar(active)
      for (const part of [head, group]) {
        const r = part.rotation
        r.set(r.x * active, r.y * active, r.z * active)
      }
      gaze.position.multiplyScalar(active)
    }
    for (const limb of limbs) limb.solve(bind, head.quaternion)
  }
  pose(0, 0, 0, 0, false, undefined, 0, 1)
  return { group, pose, fist }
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
      const delta = Math.min(.06, time - last) * 1.65
      last = time
      const target = chapter === 1 ? 1 : 0
      bind = time ? bind + Math.sign(target - bind) * Math.min(delta, Math.abs(target - bind)) : target
      const blend = smooth(bind)
      model.pose(time, 1, 0, .45 - scroll, false, undefined, 0, blend)
      model.group.scale.setScalar(1.22 - .22 * blend)
    },
  }
}

export function mountActor(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, powerPreference: 'low-power' })
  const renderer = gl && new WebGLRenderer({ canvas, context: gl, alpha: true, antialias: false })
  renderer?.setSize(mascotRaster.width, mascotRaster.height, false)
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
  function frame(t: number) {
    const close = 1 - smooth(t / .4)
    camera.zoom = 1 + .76 * close
    camera.position.y = close * 105
    camera.updateProjectionMatrix()
  }
  return {
    live: !!renderer,
    async poster(output: HTMLCanvasElement) {
      const { paintPoster } = await import('./poster')
      frame(0)
      actor.pose(0, 0, 0, 0, false)
      updateProps(0)
      paintPoster(output, actor.group, camera)
    },
    draw(time: number, t: number, x: number, y: number, shades: boolean, cue?: PerformancePose, hover = 0) {
      if (!renderer) return
      frame(t)
      actor.pose(time, t, x, y, shades, cue, hover)
      updateProps(time, cue)
      renderer.render(scene, camera)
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

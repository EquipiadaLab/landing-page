import { BoxGeometry, Mesh, MeshBasicMaterial } from 'three'
import { makeMascot } from './mascot3d.ts'
import { makeCamera, makeFlash, makePad, makeSnare, makeStick } from './stageProps.ts'

export type Act = 'scout' | 'photo' | 'stamp' | 'player' | 'drums' | 'victory' | 'wave'
export interface Action {
  act: Act
  time: number
  age: number
  beat: number
  index: number
  gaze: number
  cover: number
  rock: boolean
}

// All positions are local to the prop. No scene reads the page's coordinates.
export const framing = {
  scout: { half: 272, center: 14, height: 114 },
  photo: { half: 211, center: -34, height: 190 },
  stamp: { half: 174, center: -7, height: 182 },
  player: { half: 226, center: -27, height: 175 },
  drums: { half: 237, center: -37, height: 190 },
  victory: { half: 324, center: -64, height: 190 },
  wave: { half: 310, center: -74, height: 190 },
}

const smooth = (a: number, b: number, t: number) => {
  const p = Math.min(1, Math.max(0, (t - a) / (b - a)))
  return p * p * (3 - 2 * p)
}
const pi = Math.PI

export function makePerformer(face?: Parameters<typeof makeMascot>[0]) {
  const { group, rig } = makeMascot(face, false)
  const { body, hands, left, right, leading, trailing, limbs } = rig
  const { head, eyes, gaze, shades } = rig.face
  const camera = makeCamera(), pad = makePad(), flash = makeFlash()
  flash.position.set(-69, 29, 84)
  camera.add(flash)
  const drum = makeSnare(), sticks = [makeStick(), makeStick()]
  const edge = new Mesh(new BoxGeometry(600, 350, 1), new MeshBasicMaterial({ colorWrite: false }))
  edge.renderOrder = -1
  edge.position.set(0, -261, 98)
  const props = [camera, pad, drum, ...sticks]
  body.add(...props)
  group.add(edge)

  function pose({ act, time, beat, age, index, gaze: look, cover, rock }: Action) {
    // Every pass writes the entire pose so two visible scenes can share one skeleton.
    props.forEach(prop => { prop.visible = false })
    edge.visible = act === 'scout'
    const fullBody = act === 'victory' || act === 'wave'
    leading.shoulder.visible = trailing.shoulder.visible = fullBody
    const idle = Math.sin(time * 2.08)
    const pulse = Math.sin(beat * 2 * pi)
    const cue = Math.sin(pi * smooth(0, .72, age))
    const energy = rock ? pulse : idle * .38
    const blink = Math.max(0, Math.cos(time * 1.49 + index + 2)) ** 245
    const side = index % 3 - 1
    body.position.set(0, 3 * energy, 0)
    head.rotation.set(.04 + .069 * energy, -.16, .09 + .02 * idle, 'ZXY')
    eyes.visible = !rock
    eyes.scale.y = 1 - .95 * blink
    shades.visible = rock
    gaze.position.set(look * 12, 1, 0)
    left.target.set(-155, -98, 29)
    right.target.set(158, -88, 26)
    left.rotation.set(pi - .2, .1, .25, 'ZXY')
    right.rotation.set(pi - .2, -.1, -.26, 'ZXY')
    leading.target.set(-74, -239 - body.position.y, 15)
    trailing.target.set(70, -239 - body.position.y, -10)
    leading.rotation.set(0, .74, 0)
    trailing.rotation.set(0, -.74, 0)
    let grip = 1, sign = 0

    if (act === 'scout') {
      // The cover masks the head while the knuckles hook over its near edge.
      const rise = smooth(.02, .49, age)
      const overshoot = Math.sin(pi * smooth(.29, .78, age))
      body.position.y = -86 + 100 * rise + 13 * overshoot + 3 * energy
      head.rotation.set(.18 - .08 * Math.abs(look), .41 * look, -.12 * look + .031 * idle, 'ZXY')
      gaze.position.y = -8
      left.target.set(-142, -55 - body.position.y, 135)
      right.target.set(142, -55 - body.position.y, 135)
      left.rotation.z = .09
      right.rotation.z = -.09
    } else if (act === 'photo' || act === 'player') {
      const snap = act === 'photo'
      const frame = smooth(.08, .46, age) - smooth(.65, 1.18, age)
      const recoil = Math.sin(pi * smooth(.48, .71, age))
      const anticipation = Math.sin(pi * smooth(0, .25, age))
      const item = snap ? camera : pad
      item.visible = true
      const lift = snap ? 133 * frame - 9 * anticipation + 9 * recoil : cue * 26 + 7 * energy
      const roll = snap ? -.1 + .1 * frame : -.1 * side + .08 * Math.sin(time * 3) + .21 * cue
      item.position.set(1, -126 + lift, 111)
      item.rotation.set(.1 * energy + .14 * recoil, -.05, roll, 'ZXY')
      head.rotation.y = snap ? .23 - .22 * frame : -.3 + .18 * side
      head.rotation.x = .09 + (snap ? -.11 * frame : .23 + .07 * energy)
      head.rotation.z = (snap ? -.12 * (1 - frame) : roll * .65) - .08 * recoil
      gaze.position.set(snap ? 9 * (1 - frame) : side * 7, snap ? 1 : -8, 0)
      left.target.set(-132, item.position.y - 113 * roll, 110)
      right.target.set(132, item.position.y + 113 * roll, 110)
      left.rotation.set(pi - .4, .23, 1.45 + roll, 'ZXY')
      right.rotation.set(pi - .45, -.22, -1.45 + roll, 'ZXY')
      flash.visible = snap && age > .45 && age < .75
      flash.scale.setScalar(.01 + Math.sin(pi * smooth(.45, .75, age)))
      flash.rotation.z = .75 * recoil
    } else if (act === 'stamp') {
      head.rotation.set(.12, -.17 + side * .1, .09 * side + cue * .1, 'ZXY')
      gaze.position.set(-9, -6, 0)
      // Travel around the cheeks before laying the gloves over the eyes.
      const arc = Math.sin(pi * cover) * 24
      left.target.set(-105 + 50 * cover - arc, -107 + 104 * cover, 76 + cover * 31 + arc)
      right.target.set(105 - 64 * cover + arc, -107 + 108 * cover, 76 + cover * 31 + arc)
      left.rotation.set(.14, pi, -.34 + .22 * cover, 'ZXY')
      right.rotation.set(.14, pi, .34 - .22 * cover, 'ZXY')
    } else if (act === 'drums') {
      drum.visible = true
      drum.position.set(0, -144, 99)
      drum.rotation.x = .31
      const pattern = (rock ? beat : time * 1.26) * pi
      head.rotation.set(.21 + energy * .1, -.12 + Math.sin(pattern) * .18, .08 * Math.cos(pattern), 'ZXY')
      gaze.position.y = -7
      for (let n = 0; n < 2; n++) {
        const d = n ? 1 : -1
        const wrist = n ? right : left
        const stroke = (.5 + .5 * d * Math.sin(pattern)) ** 2.2
        const height = 6 + 36 * (1 - stroke) + cue * 21
        const stick = sticks[n]
        stick.visible = true
        stick.position.set(132 * d, height - 46, 120)
        stick.rotation.z = d * (.64 + 1.51 * stroke - cue * .14)
        wrist.target.set(148 * d, height - 26, 93)
        wrist.rotation.set(pi - .22, -.2 * d, -.46 * d, 'ZXY')
      }
    } else if (act === 'victory') {
      const bend = Math.sin(pi * smooth(0, .28, age))
      const flight = smooth(.17, .53, age) - smooth(.53, .9, age)
      const landing = Math.sin(pi * smooth(.82, 1.14, age))
      const cheer = smooth(.1, .46, age) - smooth(.75, 1.46, age)
      body.position.y = 3 * energy + 58 * flight - 19 * bend - 13 * landing
      head.rotation.y = .29 + .12 * side
      head.rotation.z = -.17 + .2 * cheer
      gaze.position.x = 8
      left.target.set(-170, -81 + 141 * cheer - bend * 12, 29)
      right.target.set(166, -80 + 117 * cheer, 26)
      left.rotation.z = .3 - 2.67 * cheer
      right.rotation.set((pi - .3) * (1 - cheer), -.12, -.24 * (1 - cheer), 'ZXY')
      leading.target.y += flight * 89
      trailing.target.y += flight * 80
      leading.target.x -= flight * 36
      leading.rotation.z = -.29 * flight
      trailing.rotation.z = .3 * flight
      sign = cheer
    } else {
      const greet = Math.sin(pi * smooth(.06, 1.92, age))
      right.target.set(177 + 16 * greet, 23 + 26 * greet + 5 * energy, 49)
      right.rotation.set(-.12, -.15, -.19 + .38 * greet * Math.sin(age * 12) + .055 * idle, 'ZXY')
      head.rotation.y = -.28
      head.rotation.z = .12 + .135 * greet
      gaze.position.x = -10
      grip = 1 - greet
      sign = 1
    }
    hands.pose(grip, 0, sign)
    for (const link of limbs) if (link.shoulder.visible) link.solve(0, head.quaternion)
  }
  return { group, pose, rig }
}

import type { makeMascot } from '../art/mascot3d.ts'

export type Change = 'enter' | 'leave'
export const duration = { enter: 2260, leave: 1720 }
export const downbeat = { enter: .59, leave: .24 }
type Performer = ReturnType<typeof makeMascot>['rig']

const pi = Math.PI
function ease(start: number, end: number, time: number) {
  const u = Math.min(1, Math.max(0, (time - start) / (end - start)))
  return u * u * (3 - 2 * u)
}
function arc(start: number, end: number, time: number) {
  return Math.sin(pi * ease(start, end, time))
}

// A separate full-body take. The strap swings around the right shoulder in
// both directions. Only the entrance gets an airborne downstroke.
export function poseSolo(rig: Performer, change: Change, p: number) {
  const { body, hands, left, right, leading, trailing, limbs, guitar } = rig
  if (!guitar) return
  const { head, eyes, shades, gaze } = rig.face
  const enter = change === 'enter'
  // Stow the guitar a little earlier on the way out to leave room for a salute.
  const t = enter ? p : 1 - p - .135 * ease(.32, .685, p)
  const reach = ease(.18, .365, t)
  const catchNeck = ease(.32, .397, t)
  const pull = ease(.414, .572, t)
  const sweep = arc(.195, .515, t)
  const prep = arc(.235, .49, t)
  const up = enter ? arc(.445, .736, p) : 0
  const land = enter ? arc(.68, .84, p) : 0
  const hit = downbeat[change]
  const wind = arc(hit - .156, hit + .01, p)
  const strike = arc(hit - .069, hit + .106, p)
  const nod = arc(hit - .016, hit + .155, p)
  const bow = enter ? 0 : arc(.43, .683, p)
  const salute = enter ? 0 : arc(.56, .847, p)
  const tail = ease(.68, .87, t) * Math.sin(8 * pi * (t - .71))
  const dip = 24 * prep + 22 * land + 13 * bow

  body.position.set(-21 * sweep - 12 * up, 80 - dip + 53 * up + 4 * tail, 0)
  head.rotation.set(.045 + .27 * prep - .13 * wind + .27 * nod + .32 * bow,
    -.16 + .51 * sweep - .15 * up, .14 - .34 * sweep + .16 * wind - .13 * nod + .12 * salute, 'ZXY')
  gaze.position.set(10 * sweep, -9 * sweep, 0)
  eyes.scale.y = 1 - .95 * (enter ? arc(.214, .273, p) : arc(.632, .715, p))
  const drop = ease(.35, .515, t)
  eyes.visible = drop < .94
  shades.visible = drop > 0
  shades.position.y = 212 * (1 - drop) - (enter ? 9 * arc(.483, .547, t) : 0)
  shades.rotation.z = -.3 * (1 - drop)
  shades.position.z = 80 + 22 * (1 - drop)

  // Start stowed behind the shell. Bring the neck to the glove, then rotate
  // the body of the instrument around the fret being held, not its centre.
  const draw = ease(.212, .364, t)
  const size = .54 + .46 * draw
  const angle = .06 + 1.56 * draw - 1.07 * pull + .16 * wind - .078 * strike + .03 * tail
  const x = 48 + 138 * draw - 77 * pull
  const y = 2 + 52 * draw - 85 * pull + 12 * wind - 10 * strike
  const z = -143 + 235 * ease(.302, .462, t)
  guitar.visible = draw > 0
  guitar.scale.setScalar(size)
  guitar.rotation.set(-.04, -.04, angle, 'ZXY')
  guitar.position.set(x - Math.cos(angle) * 194 * size, y - Math.sin(angle) * 194 * size, z)

  const grip = 1 - .45 * arc(.175, .373, t)
  hands.pose(grip, salute, 1 - reach)
  // Offset the cuff in the neck's local axes. The curled fingers, rather
  // than the centre of the wrist, land on the strings as the neck rotates.
  const cuffX = x - 9 * Math.cos(angle) + 37 * Math.sin(angle)
  const cuffY = y - 9 * Math.sin(angle) - 37 * Math.cos(angle)
  right.target.set(174 + (cuffX - 174) * reach, 18 + 30 * salute + (cuffY - 18) * reach,
    38 + (z - 14) * catchNeck)
  right.rotation.set(-.08 + .36 * reach, -.05 + (pi - .23) * reach,
    -.1 + (angle - .1) * reach - .25 * salute, 'ZXY')
  left.target.set(-152 + 43 * pull + 21 * strike - 9 * sweep,
    -76 + 35 * wind - 42 * strike + 11 * tail + 13 * sweep, 47 + 97 * ease(.386, .56, t) + 22 * strike)
  left.rotation.set(pi - .33 - .14 * strike, .19, .28 + .43 * pull + .28 * wind - .41 * strike, 'ZXY')

  // Plant the soles through anticipation and landing. One shoe kicks towards
  // the lens in flight, while the other folds back.
  const floor = -236 + dip - 4 * tail
  leading.target.set(-91 - 46 * up, floor + 85 * up, 17 + 85 * up)
  trailing.target.set(78 + 43 * up, floor + 48 * up, -12 - 55 * up)
  leading.rotation.set(-.1 - .86 * up, .72 - .26 * up, -.08 - .4 * up, 'ZXY')
  trailing.rotation.set(.18 * up, -.67, .26 * up, 'ZXY')
  for (const link of limbs) link.solve(0, head.quaternion)
  return { up, strike, wind }
}

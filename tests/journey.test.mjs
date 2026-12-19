import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Box3, Group, Vector3, Quaternion, Euler, OrthographicCamera } from 'three'
import { makeChain } from '../src/art/mascotRig.ts'
import { makeHands } from '../src/art/hands3d.ts'
import { makeMascot } from '../src/art/mascot3d.ts'
import { paintPoster } from '../src/art/poster.ts'

// Only the face decals require a browser canvas. The camera-facing joints,
// gloves, sleeves and shoes below are the actual Three.js animation rig.
function actor() {
  const face = { head: new Group(), gaze: new Group(), eyes: new Group(), shades: new Group() }
  const model = makeMascot(face)
  const joint = name => model.group.getObjectByName(name)
  const draw = (time, pose) => {
    model.pose(time, pose)
    model.group.updateMatrixWorld(true)
  }
  return { ...face, group: model.group, draw, joint, left: joint('left.wrist'), right: joint('right.wrist') }
}

const position = joint => joint.getWorldPosition(new Vector3())
const bounds = part => new Box3().setFromObject(part, true)

test('the T-pose extends horizontally at the shoulders and vertically at the hips', () => {
  for (const side of [-1, 1]) for (const arm of [true, false]) {
    const limb = makeChain('test', side, arm, new Group())
    const rest = position(limb.end)
    const axis = arm ? new Vector3(side, 0, 0) : new Vector3(0, -1, 0)
    const length = arm ? 84 : 78
    assert.ok(rest.distanceTo(position(limb.shoulder).addScaledVector(axis, length * 2)) < 1e-6)
    const turn = new Quaternion().setFromEuler(new Euler(.15, -.52, .18))
    limb.rotation.set(.2, .4, -.1)
    for (const reach of [75, 600]) {
      limb.target.set(side * reach, -127, 72)
      limb.solve(0, turn)
      assert.ok(Math.abs(position(limb.elbow).distanceTo(position(limb.shoulder)) - length) < 1e-6)
      assert.ok(Math.abs(position(limb.end).distanceTo(position(limb.elbow)) - length) < 1e-6)
      assert.ok(limb.end.getWorldQuaternion(new Quaternion()).angleTo(new Quaternion().setFromEuler(limb.rotation)) < 1e-6)
      if (reach === 75) assert.ok(position(limb.end).distanceTo(limb.target) < 1e-6)
    }
    limb.solve(1)
    assert.ok(position(limb.end).distanceTo(rest) < 1e-6)
  }
})

test('the cuff centre stays on its wrist and the glove meshes reuse their buffers', () => {
  const { fist, rock, pose } = makeHands()
  const surfaces = [...fist.children, ...rock.children]
  const buffers = surfaces.map(mesh => mesh.geometry.attributes.position)
  const cuff = new Vector3()
  for (let i = 0; i <= 20; i++) {
    pose(i / 20, i / 20)
    surfaces.forEach((mesh, j) => {
      const points = mesh.geometry.attributes.position
      assert.equal(points, buffers[j])
      assert.ok(points.array.every(Number.isFinite))
      assert.ok(mesh.geometry.index.array.every(n => n < points.count))
      cuff.fromBufferAttribute(points, 0)
      assert.ok(Math.hypot(cuff.x, cuff.z) < 1e-5 && Math.abs(cuff.y) < 15)
    })
  }
})

test('the rock sign has two distinct fingertips above the knuckles, the fist has none', () => {
  const { fist, rock, pose } = makeHands()
  for (const spread of [0, .5, 1]) {
    pose(1, spread)
    assert.ok(bounds(fist).max.y < 90)
    const tips = []
    const points = rock.children[0].geometry.attributes.position
    for (let i = 0; i < points.count; i++) if (points.getY(i) > 96) tips.push(points.getX(i))
    assert.ok(tips.some(x => x < -30) && tips.some(x => x > 30))
    assert.ok(tips.every(x => Math.abs(x) > 22))
  }
})

test('breathing leaves the glove buffers alone and a salute updates only the raised hand', () => {
  const { draw, left, right } = actor()
  const versions = hand => hand.children.map(mesh => mesh.geometry.attributes.position.version)
  draw(0)
  const fist = versions(left), sign = versions(right)
  draw(1)
  assert.deepEqual(versions(left), fist)
  assert.deepEqual(versions(right), sign)
  draw(1, { salute: 1 })
  assert.deepEqual(versions(left), fist)
  assert.ok(versions(right).every((v, i) => v > sign[i]))
})

test('without WebGL the PSX poster retains both white fingertips and the space between them', () => {
  const { rock, pose } = makeHands()
  pose(1)
  // Two model units per pixel, as in the close-up. Sample above the curled fingers.
  const camera = new OrthographicCamera(-70, 70, 135, -19, 1, 900)
  camera.position.z = 450
  let pixels
  const context = {
    createImageData: (w, h) => ({ data: new Uint8ClampedArray(4 * w * h) }),
    putImageData: image => { pixels = image.data },
  }
  const width = 70, height = 77
  paintPoster({ width, height, getContext: () => context }, rock, camera)
  for (let row = 16; row < 21; row++) {
    const offset = row * width * 4
    const strip = x => offset + x * 4
    assert.ok(pixels[strip(15)] > 150 && pixels[strip(55)] > 150)
    assert.equal(pixels[strip(35) + 3], 0)
  }
})

test('both palms open symmetrically and point down in the reference pose', () => {
  const { left, right, draw } = actor()
  draw(2, { bind: 1, display: true })
  for (const [wrist, sign] of [[left, -1], [right, 1]]) {
    const q = wrist.getWorldQuaternion(new Quaternion())
    assert.ok(new Vector3(0, 1, 0).applyQuaternion(q).x * sign > .999)
    assert.ok(new Vector3(0, 0, 1).applyQuaternion(q).y < -.999)
    const box = bounds(wrist)
    assert.ok(box.max.x - box.min.x > 140)
  }
  assert.ok(Math.abs(bounds(left).min.x + bounds(right).max.x) < .001)
})

test('the hero salute lifts the wrist, and its fingers open after the gesture starts', () => {
  const { draw, right, left } = actor()
  draw(0)
  const hand = position(right)
  const closed = bounds(left)
  const raised = bounds(right)
  draw(0, { salute: .1 })
  assert.ok(position(right).y < hand.y)
  draw(0, { salute: 1 })
  assert.ok(position(right).y > hand.y + 14)
  assert.ok(bounds(right).max.y > raised.max.y)
  draw(0)
  assert.ok(bounds(left).equals(closed) && bounds(right).equals(raised))
})

test('the hands return smoothly to the same pose when the T-pose transition reverses', () => {
  const { draw, left, right } = actor()
  const path = []
  for (let i = 0; i <= 120; i++) {
    const frame = Math.min(i, 120 - i)
    draw(.3, { display: true, bind: frame / 60 })
    const points = [left, right].map(w => bounds(w).getCenter(new Vector3()))
    if (i > 0) points.forEach((p, j) => assert.ok(p.distanceTo(path[i - 1][j]) < 7))
    if (frame !== i) points.forEach((p, j) => assert.ok(p.distanceTo(path[frame][j]) < 1e-5))
    path.push(points)
  }
})

test('neither glove covers the smile or eyes, even at the extremes of the pointer', () => {
  const { draw, head, left, right } = actor()
  const landmarks = [[-104,0], [-90,-33], [-72,-58], [-50,-82], [0,-95], [43,-85], [75,-60], [100,0], [-84,50], [71,50]]
  const v = new Vector3()
  for (const x of [-1, 0, 1]) for (const y of [-1, 0, 1]) for (const salute of [0, .5, 1]) {
    draw(1.2, { x, y, salute })
    const face = landmarks.map(([a,b]) => head.localToWorld(new Vector3(a,b,77)))
    for (const hand of [left,right]) for (const mesh of hand.children) {
      const points = mesh.geometry.attributes.position
      for (let i = 0; i < points.count; i++) {
        v.fromBufferAttribute(points, i).applyMatrix4(mesh.matrixWorld)
        for (const point of face) {
          if (v.z < point.z) continue
          assert.ok((v.x - point.x) ** 2 + (v.y - point.y) ** 2 > 8 ** 2)
        }
      }
    }
  }
})

test('scroll only cues a nod and a glance down, without a long trip or a spin', () => {
  const { draw, group, head, gaze } = actor()
  draw(0)
  const start = group.position.clone()
  const pitch = head.rotation.x
  const look = gaze.position.y
  for (let i = 0; i <= 20; i++) {
    draw(0, { scroll: i / 20 })
    assert.equal(group.position.x, start.x)
    assert.ok(group.position.distanceTo(start) <= 8)
    assert.ok(Math.abs(group.rotation.z) < .05)
  }
  assert.ok(head.rotation.x > pitch && gaze.position.y < look)
})

test('arms stay inside the close-up and shoes below the marquee while idling or gesturing', () => {
  const { draw, left, right, joint } = actor()
  for (let i = 0; i < 16; i++) for (const salute of [0, .5, 1]) {
    const a = Math.PI * i / 8
    draw(i / 4, { x: Math.sin(a), y: Math.cos(a), salute })
    // 720 world units per portrait width before camera zoom. The lower
    // crop can be at most 47.5% of a portrait width under the optical axis.
    assert.ok(bounds(left).min.x > -230 && bounds(right).max.x < 244)
    for (const foot of ['left.ankle','right.ankle']) {
      const distance = 105 - bounds(joint(foot)).max.y
      assert.ok(distance * 1.6 / 720 > .475)
    }
  }
})

test('rockstar mode swaps eyes for sunglasses without disturbing the pose', () => {
  const { draw, shades, eyes, right } = actor()
  draw(1)
  const hand = position(right)
  assert.ok(eyes.visible && !shades.visible)
  draw(1, { shades: true })
  assert.ok(shades.visible && !eyes.visible)
  assert.ok(hand.distanceTo(position(right)) < 1e-5)
})

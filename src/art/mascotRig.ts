import {
  CylinderGeometry, DynamicDrawUsage, Euler, Group, Mesh, MeshStandardMaterial, Quaternion, Vector3,
} from 'three'

const up = new Vector3(0, 1, 0)

// One continuous sleeve bridges the two rigid bones. Keep its cross-section
// round as the elbow bends, with no intersecting caps or seams at the knee.
function sleeve(shoulder: Group, elbow: Group, length: number, radius: number) {
  const sides = 12, rings = 14
  const geometry = new CylinderGeometry(radius, radius, 1, sides, rings, true)
  const points = geometry.getAttribute('position')
  if ('setUsage' in points) points.setUsage(DynamicDrawUsage)
  const rest = points.array.slice()
  const rubber = new MeshStandardMaterial({ color: 0x1d1d21, roughness: .5, flatShading: true })
  const skin = new Mesh(geometry, rubber)
  skin.frustumCulled = false
  shoulder.add(skin)
  const lower = new Vector3(), tangent = new Vector3(), center = new Vector3(), point = new Vector3()
  const turn = new Quaternion()
  return () => {
    lower.copy(up).applyQuaternion(elbow.quaternion)
    for (let ring = 0; ring <= rings; ring++) {
      const t = 1 - ring / rings
      const s = 1 - t
      // Cubic Bézier in shoulder space, tangent to each bone at its end.
      center.copy(up).multiplyScalar((1 - s ** 3) * length).addScaledVector(lower, t ** 3 * length)
      tangent.copy(up).multiplyScalar(s * s).addScaledVector(lower, t * t).normalize()
      turn.setFromUnitVectors(up, tangent)
      for (let i = ring * (sides + 1); i < (ring + 1) * (sides + 1); i++) {
        point.set(rest[3 * i], 0, rest[3 * i + 2]).applyQuaternion(turn).add(center)
        points.setXYZ(i, point.x, point.y, point.z)
      }
    }
    points.needsUpdate = true
  }
}

// Neutral coordinates are relative to the centre of the case, +Z towards the lens.
// Each chain has two equal links. A pole picks the side that the elbow or knee bends to.
export function makeChain(name: string, side: -1 | 1, arm: boolean, end: Group) {
  const length = arm ? 84 : 78
  const shoulder = new Group()
  const elbow = new Group()
  shoulder.name = name + (arm ? '.shoulder' : '.hip')
  elbow.name = name + (arm ? '.elbow' : '.knee')
  end.name = name + (arm ? '.wrist' : '.ankle')
  shoulder.position.set(side * (arm ? 110 : 59), arm ? -18 : -96, arm ? -14 : 0)
  elbow.position.y = end.position.y = length
  shoulder.add(elbow)
  elbow.add(end)
  const bendSleeve = sleeve(shoulder, elbow, length, arm ? 17 : 18)

  const socket = shoulder.position.clone()
  const rest = socket.clone()
  if (arm) rest.x += side * length * 2
  else rest.y -= length * 2
  const target = rest.clone()
  // The left sleeve arcs over the hanging fist, the other scoops under the salute.
  const pole = arm ? new Vector3(side, side === 1 ? -1.25 : .63, -.18) : new Vector3(side * .2, .05, 1)
  const axis = new Vector3(), bend = new Vector3(), segment = new Vector3()
  const forearm = new Quaternion()
  const rotation = new Euler()
  // Both open gloves are authored pointing up, with their palms facing +Z.
  if (arm) rotation.set(0, side * Math.PI / 2, -side * Math.PI / 2, 'ZXY')
  else rotation.y = -side * Math.PI / 2
  const neutral = new Quaternion().setFromEuler(rotation)

  // The animator moves the wrist/ankle and sets its world-facing orientation.
  // Solve for both joints analytically, including the fully straight T-pose.
  function solve(bind = 0, shell?: Quaternion) {
    shoulder.position.copy(socket)
    // Keep the joints inside the volume of the case when it turns.
    if (shell) shoulder.position.applyQuaternion(shell).lerp(socket, arm ? .14 : .35)
    axis.lerpVectors(target, rest, bind).sub(shoulder.position)
    const distance = Math.min(length * 2, axis.length())
    axis.normalize()
    const height = Math.sqrt(Math.max(0, length ** 2 - (distance * .5) ** 2))
    bend.copy(pole).addScaledVector(axis, -pole.dot(axis)).normalize().multiplyScalar(height)
    segment.copy(axis).multiplyScalar(distance * .5).add(bend).normalize()
    shoulder.quaternion.setFromUnitVectors(up, segment)
    segment.copy(axis).multiplyScalar(distance * .5).sub(bend).normalize()
    forearm.setFromUnitVectors(up, segment)
    elbow.quaternion.copy(shoulder.quaternion).invert().multiply(forearm)
    end.quaternion.setFromEuler(rotation).slerp(neutral, bind)
      .premultiply(forearm.invert())
    bendSleeve()
  }
  solve()
  return { shoulder, elbow, end, target, rotation, solve }
}

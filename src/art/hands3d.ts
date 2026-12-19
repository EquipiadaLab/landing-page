import {
  BackSide, BufferAttribute, BufferGeometry, Color, DynamicDrawUsage, Group,
  Mesh, MeshBasicMaterial, MeshStandardMaterial, Vector3,
} from 'three'

// Each section is a padded ellipse perpendicular to the centreline.
// The cuff is centred on the joint. +Y points towards the fingers, +Z out of the palm.
type Ring = [x: number, y: number, z: number, radius: number, depth?: number]
const across = new Vector3(1, 0, 0)
const alongThumb = new Vector3(0, 1, -.35)
const sides = 12
const circle = Array.from({ length: sides }, (_, i) => {
  const a = i * Math.PI * 2 / sides
  return [Math.cos(a), Math.sin(a)]
})

const palm: Ring[] = [
  [0,-5,0,0], [0,0,0,22,18], [0,13,0,29,20], [-1,26,0,39,23],
  [0,42,0,44,22], [0,52,1,43,17], [0,62,1,37,10], [0,64,1,0],
]
const cuff: Ring[] = [
  [0,-11,0,0], [0,-11,0,23,21], [0,-9,0,31,28], [0,-4,0,35,31],
  [0,4,0,35,31], [0,8,0,32,28], [0,9,0,31,27], [0,12,0,28,24], [0,12,0,0],
]

// The same finger unrolls from a fist into the neutral hand. The lengths
// between knuckles stay constant while their angles change, including the tip.
const finger = [
  // length, flexion, radius
  [0, 0, 0], [9, 0, 10], [11, .11, 12], [9, .5, 12.4], [9, 1.15, 12.5],
  [9, 1.78, 12.3], [10, 2.46, 12], [11, 3, 11.6], [10, 3.28, 11.1],
  [6, 3.42, 9.7], [4, 3.49, 6.5], [2, 3.5, 0],
]
function digit(x: number, length: number, width: number, curl: number, splay: number, lift = 0) {
  let y = 37 + lift * .48, z = -9 + lift
  return finger.map(([step, angle, radius]): Ring => {
    const bend = angle * curl + .07
    const extension = step * length * Math.cos(bend)
    x += extension * Math.sin(splay)
    y += extension * Math.cos(splay)
    z += step * length * Math.sin(bend)
    return [x, y, z, radius * width, radius]
  })
}

function thumb(grip: number): Ring[] {
  // Sweep the thumb around the knuckles before it rests across them.
  const arc = Math.sin(grip * Math.PI)
  return [
    [-16,16,3,0], [-23,20,8,13], [-29,26,18,16],
    [-39 + grip * 6,34 - grip * 4,20 + grip * 10,15],
    [-47 + grip * 17,39 - grip * 2,23 + grip * 19 + arc * 8,14],
    [-53 + grip * 32,45 - grip * 3,24 + grip * 26 + arc * 12,13],
    [-57 + grip * 48,53 - grip * 9,24 + grip * 28 + arc * 14,12.5],
    [-59 + grip * 58,59 - grip * 15,23 + grip * 28 + arc * 14,11],
    [-60 + grip * 64,64 - grip * 21,22 + grip * 28 + arc * 14,7],
    [-61 + grip * 68,67 - grip * 25,21 + grip * 28 + arc * 14,0],
  ]
}

// Trace the valley between curled knuckles. Each crease follows the bend of
// the two adjacent digits and recedes into the glove as the hand opens.
function seam(a: Ring[], b: Ring[], grip: number) {
  return a.slice(1, 9).map(([x, y, z], n): Ring => {
    const i = n + 1
    const dy = a[i+1][1] - a[i-1][1], dz = a[i+1][2] - a[i-1][2]
    const distance = 8.8 * grip / Math.hypot(dy, dz)
    return [(x + b[i][0]) / 2, (y + b[i][1]) / 2 + dz * distance,
      (z + b[i][2]) / 2 - dy * distance, n === 0 || n === 7 ? 0 : 1.65 * grip]
  })
}

function glove(horns: boolean) {
  const group = new Group()
  const count = (cuff.length + palm.length + 4 * finger.length + thumb(0).length + (horns ? 1 : 3) * 8) * sides
  const cloth = new BufferAttribute(new Float32Array(count * 3), 3).setUsage(DynamicDrawUsage)
  const outline = new BufferAttribute(new Float32Array(count * 3), 3).setUsage(DynamicDrawUsage)
  const color = new BufferAttribute(new Float32Array(count * 3), 3)
  const indices: number[] = []
  const paper = new Color('#f8f7f2')
  const shadow = new Color('#615951')
  const black = new Color('#101010')
  const shade = new Color()
  const dir = new Vector3(), u = new Vector3(), v = new Vector3()
  const point = new Vector3(), normal = new Vector3()
  let index = 0, built = false

  // Shared topology for the fabric and the ink silhouette. Collapsing the
  // end rings to poles closes the volumes, even on the back of the turntable.
  function sweep(rows: Ring[], edge: number, axis = across, crease = false) {
    for (let i = 0; i < rows.length; i++) {
      const [x, y, z, w, h = w] = rows[i]
      const first = i === 0, last = i === rows.length - 1
      const a = rows[first ? i : i - 1], b = rows[last ? i : i + 1]
      dir.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize()
      v.crossVectors(dir, axis).normalize()
      u.crossVectors(v, dir)
      const taper = (a[3] - b[3]) / Math.max(1, Math.hypot(b[0]-a[0], b[1]-a[1], b[2]-a[2]))
      for (let j = 0; j < sides; j++, index++) {
        const [c, s] = circle[j]
        point.set(x, y, z).addScaledVector(u, c * w).addScaledVector(v, s * h)
        cloth.setXYZ(index, point.x, point.y, point.z)
        normal.copy(u).multiplyScalar(c).addScaledVector(v, s)
        if (first || last) normal.copy(dir).multiplyScalar(first ? -1 : 1)
        else normal.addScaledVector(dir, taper).normalize()
        point.addScaledVector(normal, edge)
        outline.setXYZ(index, point.x, point.y, point.z)
        if (built) continue
        // A narrow grey seam survives the low resolution where two fingers touch.
        const lip = rows === cuff && i >= rows.length - 3
        shade.copy(edge && !lip ? paper : black).lerp(shadow, crease ? c ** 4 : 0)
        color.setXYZ(index, shade.r, shade.g, shade.b)
        if (last) continue
        const next = j === sides - 1 ? index + 1 - sides : index + 1
        if (!first) indices.push(index, next, index + sides)
        if (i < rows.length - 2) indices.push(index + sides, next, next + sides)
      }
    }
  }

  let lastGrip = -1, lastSpread = -1, lastSign = -1
  function pose(grip: number, spread = 0, sign = 1) {
    if (grip === lastGrip && spread === lastSpread && sign === lastSign) return
    lastGrip = grip
    lastSpread = spread
    lastSign = sign
    const raised = horns ? grip * sign : 0
    const open = grip - .958 * raised
    // Leave room for the pads between the thumb and palm. Burying their
    // tips in the palm makes the ink outline break up at PSX resolution.
    const folded = grip - raised * .09
    const fingers = [
      digit(-31, 1.01, .99, open, -.055 - raised * (.09 + .05 * spread)),
      digit(-10, 1.06, 1, folded, -.017, raised * 6),
      digit(11, .99, .99, folded, .018, raised * 6),
      digit(31, .84, .93, open, .058 + raised * (.11 + .06 * spread)),
    ]
    index = 0
    sweep(cuff, 3.25)
    sweep(palm, 3)
    for (const path of fingers) sweep(path, 3, across, true)
    for (let i = 0; i < 3; i++) {
      if (!horns || i === 1) sweep(seam(fingers[i], fingers[i+1], grip), 0)
    }
    sweep(thumb(grip), 3.5, alongThumb)
    cloth.needsUpdate = outline.needsUpdate = true
    built = true
  }

  pose(0)
  const white = new BufferGeometry().setAttribute('position', cloth).setAttribute('color', color).setIndex(indices)
  const ink = new BufferGeometry().setAttribute('position', outline).setIndex(indices)
  const fabric = new Mesh(white, new MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: .95 }))
  const border = new Mesh(ink, new MeshBasicMaterial({ color: '#101010', side: BackSide }))
  // A single mirror gives the opposite thumb, including when the palm opens.
  if (!horns) fabric.scale.x = border.scale.x = -1
  group.add(fabric, border)
  return { group, pose }
}

export function makeHands() {
  const left = glove(false)
  const right = glove(true)
  return {
    fist: left.group, rock: right.group,
    pose(grip: number, spread = 0, sign = 1) {
      left.pose(grip)
      right.pose(grip, spread, sign)
    },
  }
}

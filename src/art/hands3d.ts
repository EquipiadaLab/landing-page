import {
  BufferGeometry, Color, Float32BufferAttribute, Group, Mesh, MeshBasicMaterial,
  MeshStandardMaterial, Vector3,
} from 'three'

type Point = [x: number, y: number, z: number]
type Ring = [...Point, width: number, depth?: number]

const tau = Math.PI * 2
const front = new Vector3(0, 0, 1)
const paper = new Color('#f8f7f2')
const shadow = new Color('#c2bdb4')

// Build the volumes in the original glove drawings' coordinates, with +Z towards the lens.
// Batch fabric into one surface and inverted outlines + short seams into another.
function glove() {
  const cloth: number[] = [], colors: number[] = [], faces: number[] = []
  const ink: number[] = [], borders: number[] = []

  function skin(rings: Vector3[][], weight: number, closed = false) {
    const geometry = new BufferGeometry().setFromPoints(rings.flat())
    const n = rings[0].length
    const triangles: number[] = []
    for (let i = 0; i < rings.length - (closed ? 0 : 1); i++) {
      const a = i * n, b = (i + 1) % rings.length * n
      for (let j = 0; j < n; j++) {
        const k = (j + 1) % n
        triangles.push(a+j, a+k, b+j, b+j, a+k, b+k)
      }
    }
    geometry.setIndex(triangles)
    geometry.computeVertexNormals()
    const normal = new Vector3(), pos = new Vector3()
    const base = cloth.length / 3, edge = ink.length / 3
    for (let i = 0; i < geometry.attributes.position.count; i++) {
      pos.fromBufferAttribute(geometry.attributes.position, i)
      normal.fromBufferAttribute(geometry.attributes.normal, i)
      if (weight) {
        cloth.push(pos.x, pos.y, pos.z)
        const color = paper.clone().lerp(shadow, Math.max(0, .12 - normal.y * .74 - normal.z * .23))
        colors.push(color.r, color.g, color.b)
        pos.addScaledVector(normal, weight)
      }
      ink.push(pos.x, pos.y, pos.z)
    }
    if (weight) faces.push(...triangles.map(i => i + base))
    if (weight) triangles.reverse()
    borders.push(...triangles.map(i => i + edge))
    geometry.dispose()
  }

  // Sections perpendicular to the digit's path allow the same finger to curl in all axes.
  function loft(rows: Ring[], weight = 3, sides = 12) {
    const centers = rows.map(([x, y, z]) => new Vector3(x, -y, z))
    skin(rows.map(([, , , w, h = w], i) => {
      const dir = centers[Math.min(i+1, rows.length-1)].clone().sub(centers[Math.max(0, i-1)]).normalize()
      const right = front.clone().cross(dir).normalize()
      const up = dir.clone().cross(right)
      return Array.from({ length: sides }, (_, j) => {
        const angle = j * tau / sides
        return centers[i].clone().addScaledVector(right, w * Math.cos(angle)).addScaledVector(up, h * Math.sin(angle))
      })
    }), weight)
  }
  function seam(a: Point, b: Point, c: Point, r = 2) {
    loft([[...a, r * .65], [...b, r], [...c, r * .65]], 0, 6)
  }
  // A padded torus wraps around the arm instead of ending in a flat band.
  function cuff(x: number, y: number, width: number, slope: number, arch: number) {
    skin(Array.from({ length: 20 }, (_, i) => {
      const a = i * tau / 20
      return Array.from({ length: 8 }, (_, j) => {
        const b = j * tau / 8
        const dx = Math.cos(a) * (width + 11 * Math.cos(b))
        return new Vector3(x + dx, -y - slope * dx + arch * Math.sin(a) + 13 * Math.sin(b), (32 + 11 * Math.cos(b)) * Math.sin(a))
      })
    }), 3.4, true)
  }

  function finish(x: number, y: number, cx: number, cy: number, degrees: number) {
    const group = new Group()
    const angle = -degrees * Math.PI / 180
    function place(data: number[], indices: number[]) {
      const geo = new BufferGeometry().setAttribute('position', new Float32BufferAttribute(data, 3)).setIndex(indices)
      return geo.translate(-cx, cy, 0).rotateZ(angle).translate(x + cx, -y - cy, 0)
    }
    const fabric = place(cloth, faces)
    fabric.setAttribute('color', new Float32BufferAttribute(colors, 3))
    fabric.computeVertexNormals()
    group.add(
      new Mesh(fabric, new MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: .93 })),
      new Mesh(place(ink, borders), new MeshBasicMaterial({ color: '#101010' })),
    )
    return group
  }
  return { loft, seam, cuff, finish }
}

function horns() {
  const { loft, seam, cuff, finish } = glove()
  loft([[67,80,0,0],[67,89,0,43,20],[70,106,0,62,31],[70,132,0,68,37],
    [70,155,0,63,36],[70,175,0,52,33],[70,194,0,33,24],[70,198,0,0]])
  // Raised index and little finger.
  loft([[17,7,2,0],[17,10,2,10],[18,19,1,16],[20,36,0,18],[27,69,-2,19],
    [35,102,-1,22],[38,120,0,16],[40,132,0,0]])
  loft([[149,24,3,0],[148,28,3,11],[145,36,1,17],[140,55,0,19],
    [127,89,-1,19],[117,117,-1,23],[116,136,-1,0]])
  // Bent knuckles overlap the palm, behind the crossing thumb.
  loft([[51,76,23,0],[51,80,26,14],[51,90,31,21],[51,108,35,23],
    [52,131,35,22],[53,143,31,15],[53,149,27,0]])
  loft([[94,85,20,0],[93,89,24,14],[91,101,31,21],[88,120,34,22],
    [85,138,34,20],[84,149,30,15],[83,154,26,0]])
  loft([[51,185,12,0],[40,174,20,22],[27,157,27,26],[21,136,36,25],
    [22,121,45,22],[36,117,54,20],[58,121,58,18],[71,125,57,14],[80,128,54,0]])
  cuff(71, 194, 43, -.035, -7)
  seam([13,48,16],[18,47,17],[22,47,17])
  seam([132,60,17],[138,62,18],[143,64,17])
  seam([29,100,54],[47,101,61],[66,107,64], 2.5)
  seam([41,148,48],[46,141,49],[51,138,58])
  seam([83,168,32],[99,162,30],[111,151,26])
  seam([47,194,37],[51,197,39],[54,201,40], 1.6)
  return finish(506 - 559, 42 - 227, 72, 112, 12)
}

function clenched() {
  const { loft, seam, cuff, finish } = glove()
  loft([[64,24,-5,0],[64,32,-5,40,23],[64,49,-6,57,32],[65,72,-6,66,40],
    [66,94,-6,64,39],[65,110,-4,51,29],[62,125,-2,0]])
  // Curl the three visible knuckles up from the underside of the fist.
  loft([[10,69,-8,0],[16,83,4,16],[17,103,9,19],[21,117,12,14],[25,124,14,0]], 2.4)
  loft([[37,76,0,0],[37,93,9,22],[37,116,13,23],[40,131,11,16],[42,138,9,0]], 2.6)
  loft([[66,83,0,0],[63,101,13,21],[63,121,14,23],[66,134,12,16],[68,141,9,0]], 2.6)
  loft([[93,41,7,0],[101,50,13,19],[109,71,14,26],[111,91,13,21],[108,106,12,0]])
  loft([[94,137,20,0],[89,132,25,14],[83,119,32,22],[77,99,37,23],
    [72,85,37,19],[69,76,34,13],[67,71,31,0]])
  cuff(62, 28, 32, -.21, 4)
  seam([35,55,27],[44,49,27],[56,45,26])
  seam([45,59,30],[50,56,30],[58,54,29], 1.8)
  seam([65,62,30],[83,59,28],[99,70,36])
  seam([4,86,15],[13,81,20],[20,78,21])
  loft([[20,118,26,1.8],[22,106,27,2.5],[28,94,29,2.5],[35,92,31,2.5],[51,91,31,1.6]], 0, 6)
  seam([42,133,27],[46,119,31],[57,112,34], 2.5)
  seam([81,94,59],[90,87,53],[98,86,43])
  return finish(80 - 9 - 127, 308 - 21 - 327, 64, 70, -13)
}

export function makeHands(): { fist: Group; rock: Group } {
  return { fist: clenched(), rock: horns() }
}

import {
  BufferGeometry, Color, CylinderGeometry, ExtrudeGeometry, Float32BufferAttribute,
  Group, Mesh, MeshStandardMaterial, Shape, Vector2,
} from 'three'
import type { PerformancePose } from './mascot3d'

const ink = '#101010'
const paper = '#f8f7f2'
const red = '#ff3838'
const wine = '#b51e2b'
type Outline = [number, number][]

// Bake flat colors and facets into one draw call per moving piece.
function piece() {
  const vertices: number[] = []
  const colors: number[] = []
  function add(geo: BufferGeometry, tint: string, x: number, y: number, z: number) {
    const color = new Color(tint)
    const points = geo.attributes.position
    for (let i = 0; i < (geo.index?.count ?? points.count); i++) {
      const n = geo.index ? geo.index.getX(i) : i
      vertices.push(points.getX(n) + x, points.getY(n) + y, points.getZ(n) + z)
      colors.push(color.r, color.g, color.b)
    }
    geo.dispose()
  }
  function cut(outline: Outline, tint: string, z: number, depth: number) {
    const shape = new Shape(outline.map(([x, y]) => new Vector2(x, y)))
    add(new ExtrudeGeometry(shape, { depth, bevelEnabled: false }), tint, 0, 0, z)
  }
  function disc(radius: number, tint: string, x: number, y: number, z: number, depth: number) {
    add(new CylinderGeometry(radius, radius, depth, 12).rotateX(Math.PI / 2), tint, x, y, z)
  }
  function finish() {
    const geo = new BufferGeometry()
    geo.setAttribute('position', new Float32BufferAttribute(vertices, 3))
    geo.setAttribute('color', new Float32BufferAttribute(colors, 3))
    geo.computeVertexNormals()
    return new Mesh(geo, new MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: .62 }))
  }
  return { cut, disc, finish }
}

function cameraBody() {
  const { cut, disc, finish } = piece()
  cut([[-112,-45],[-100,-57],[100,-57],[112,-45],[112,46],[100,58],
    [68,58],[54,80],[-4,80],[-18,58],[-100,58],[-112,46]], ink, -25, 50)
  cut([[-107,-41],[-98,-51],[98,-51],[107,-41],[107,42],[97,52],
    [63,52],[49,74],[0,74],[-14,52],[-97,52],[-107,42]], paper, 23, 8)
  cut([[-107,-37],[107,-37],[107,29],[-107,29]], red, 30, 6)
  cut([[-94,58],[-57,58],[-57,71],[-94,71]], red, -12, 29)
  cut([[-94,19],[-54,19],[-54,44],[-94,44]], ink, 36, 6)
  cut([[-87,26],[-61,26],[-61,38],[-87,38]], paper, 42, 2)
  // Stepped lens with a white filter ring, faceted glass and two highlights.
  disc(56, ink, 24, -1, 43, 20)
  disc(47, paper, 24, -1, 56, 9)
  disc(39, ink, 24, -1, 65, 13)
  disc(30, '#363641', 24, -1, 72, 4)
  disc(22, ink, 24, -1, 75, 4)
  disc(10, paper, 11, 11, 78, 3)
  disc(5, paper, 37, -12, 78, 3)
  return finish()
}

function glint() {
  const { cut, finish } = piece()
  const star: Outline = [[0,72],[13,15],[62,0],[13,-15],[0,-72],[-13,-15],[-62,0],[-13,15]]
  cut(star, ink, 0, 3)
  cut(star.map(([x, y]) => [x * .79, y * .79]), paper, 4, 3)
  return finish()
}

function mail() {
  const { cut, disc, finish } = piece()
  cut([[-99,64],[99,64],[99,-64],[-99,-64]], ink, -7, 14)
  cut([[-92,57],[92,57],[92,-57],[-92,-57]], paper, -10, 4)
  cut([[46,42],[78,42],[78,10],[46,10]], red, -12, 3)
  cut([[-92,57],[92,57],[92,-57],[-92,-57]], '#dad4c9', 7, 3)
  cut([[-92,-57],[0,12],[92,-57]], paper, 10, 3)
  cut([[-92,57],[-92,44],[0,-28],[92,44],[92,57]], ink, 13, 2)
  cut([[-92,57],[0,-14],[92,57]], paper, 15, 3)
  disc(25, wine, 0, -10, 20, 6)
  disc(23, red, 0, -6, 24, 6)
  cut([[-14,0],[-9,5],[0,1],[9,5],[14,0],[14,-7],[0,-19],[-14,-7]], paper, 27, 2)
  return finish()
}

// Attach to the animated glove so the grip follows the wrist throughout the pose.
export function makeJourneyProps(fist: Group) {
  const camera = cameraBody()
  const flash = glint()
  const letter = mail()
  flash.position.set(-76, 91, 52)
  camera.add(flash)
  camera.visible = letter.visible = false
  fist.add(camera, letter)

  return (time: number, cue?: PerformancePose) => {
    camera.visible = cue?.act === 'equipe' && cue.weight > .01
    letter.visible = (cue?.act === 'guia' || cue?.act === 'contato') && cue.weight > .01
    if (!cue || (!camera.visible && !letter.visible)) return
    const { weight, reaction } = cue
    const beat = Math.sin(time * 1.8)
    const lift = Math.sin(Math.PI * (1 - reaction ** 2))
    if (camera.visible) {
      camera.scale.setScalar(weight)
      camera.position.set(47, -91 + 38 * lift, 67)
      camera.rotation.set(-.08, -.2, -.1 + .035 * beat + .1 * lift)
      // A single short burst at the top of the shutter gesture.
      const light = Math.max(0, 1 - Math.abs(reaction - .707) * 5)
      flash.visible = light > 0
      flash.scale.setScalar(Math.sin(light * Math.PI / 2))
      flash.rotation.z = .1 + .55 * light
    } else {
      letter.scale.setScalar(weight)
      const toss = cue.act === 'guia' ? lift : 0
      letter.position.set(10 + 28 * toss, -58 + 128 * toss, 72)
      letter.rotation.set(-.12, .07 * beat + (cue.act === 'guia' ? 2 * Math.PI * reaction : 0), -.19 + .07 * beat + .22 * lift)
    }
  }
}

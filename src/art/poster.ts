import {
  BackSide, CanvasTexture, Color, FrontSide, Matrix4, Mesh, MeshBasicMaterial,
  MeshStandardMaterial, Vector3, type Group, type OrthographicCamera,
} from 'three'
import { psxDither } from './psx.ts'

// One still of the posed model for browsers without WebGL. The orthographic
// camera lets us interpolate depth and the face's UVs directly in screen space.
export function paintPoster(canvas: HTMLCanvasElement, group: Group, camera: OrthographicCamera): void {
  const ctx = canvas.getContext('2d')
  const { width, height } = canvas
  if (!ctx || !width || !height) return
  const image = ctx.createImageData(width, height)
  const pixels = image.data
  const depth = new Float32Array(width * height).fill(Infinity)
  const key = new Vector3(-4, 6, 5).normalize()
  const rim = new Vector3(4, 2, -3).normalize()
  const normal = new Vector3(), edge = new Vector3()
  const tint = new Color(), vertex = new Color()
  group.updateWorldMatrix(true, true)
  camera.updateMatrixWorld()
  const projection = new Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)

  group.traverseVisible(mesh => {
    if (!(mesh instanceof Mesh)) return
    const mat = mesh.material
    if (!(mat instanceof MeshStandardMaterial || mat instanceof MeshBasicMaterial) || !mat.visible) return
    const { index, attributes: { position, color, uv } } = mesh.geometry
    const sheet: HTMLCanvasElement | null = mat.map instanceof CanvasTexture ? mat.map.image : null
    const decal = sheet?.getContext('2d')?.getImageData(0, 0, sheet.width, sheet.height)
    const mirrored = mesh.matrixWorld.determinant() < 0
    const world = Array.from({ length: position.count }, (_, i) =>
      mesh.getVertexPosition(i, new Vector3()).applyMatrix4(mesh.matrixWorld))
    const screen = world.map(point => {
      const p = point.clone().applyMatrix4(projection)
      return p.set((1 + p.x) * width / 2, (1 - p.y) * height / 2, p.z)
    })

    for (let i = 0; i < (index?.count ?? position.count); i += 3) {
      const ia = index ? index.getX(i) : i
      const ib = index ? index.getX(i + 1) : i + 1
      const ic = index ? index.getX(i + 2) : i + 2
      const a = screen[ia], b = screen[ib], c = screen[ic]
      const bx = b.x - a.x, by = b.y - a.y, cx = c.x - a.x, cy = c.y - a.y
      const area = bx * cy - by * cx
      const front = mirrored ? area > 0 : area < 0
      if (!area || (mat.side === FrontSide && !front) || (mat.side === BackSide && front)) continue

      tint.copy(mat.color)
      if (mat.vertexColors && color) {
        // Average each facet in linear space, keeping the shoe panels and glove seams.
        tint.multiply(vertex.setRGB(
          (color.getX(ia) + color.getX(ib) + color.getX(ic)) / 3,
          (color.getY(ia) + color.getY(ib) + color.getY(ic)) / 3,
          (color.getZ(ia) + color.getZ(ib) + color.getZ(ic)) / 3,
        ))
      }
      if (mat instanceof MeshStandardMaterial) {
        normal.subVectors(world[ib], world[ia]).cross(edge.subVectors(world[ic], world[ia])).normalize()
        if (mirrored === front) normal.negate()
        tint.multiplyScalar(.52 + .81 * Math.max(0, normal.dot(key)) + .83 * Math.max(0, normal.dot(rim)))
      }
      const rgb = tint.getHex()
      const left = Math.max(0, Math.floor(Math.min(a.x, b.x, c.x)))
      const right = Math.min(width, Math.ceil(Math.max(a.x, b.x, c.x)))
      const top = Math.max(0, Math.floor(Math.min(a.y, b.y, c.y)))
      const bottom = Math.min(height, Math.ceil(Math.max(a.y, b.y, c.y)))
      for (let y = top; y < bottom; y++) {
        for (let x = left; x < right; x++) {
          const dx = x + .5 - a.x, dy = y + .5 - a.y
          const u = (dx * cy - dy * cx) / area, v = (dy * bx - dx * by) / area
          const w = 1 - u - v
          if (u < -1e-7 || v < -1e-7 || w < -1e-7) continue
          const z = w * a.z + u * b.z + v * c.z
          const p = y * width + x
          if (z > depth[p] || z < -1 || z > 1) continue
          if (decal && uv) {
            const s = w * uv.getX(ia) + u * uv.getX(ib) + v * uv.getX(ic)
            const t = w * uv.getY(ia) + u * uv.getY(ib) + v * uv.getY(ic)
            const tx = Math.max(0, Math.min(decal.width - 1, Math.floor(s * decal.width)))
            const ty = Math.max(0, Math.min(decal.height - 1, Math.floor((mat.map?.flipY ? 1 - t : t) * decal.height)))
            const src = (ty * decal.width + tx) * 4
            if (decal.data[src + 3] < 255 * mat.alphaTest) continue
            pixels[p * 4] = decal.data[src]
            pixels[p * 4 + 1] = decal.data[src + 1]
            pixels[p * 4 + 2] = decal.data[src + 2]
          } else {
            pixels[p * 4] = rgb >> 16
            pixels[p * 4 + 1] = rgb >> 8 & 255
            pixels[p * 4 + 2] = rgb & 255
          }
          pixels[p * 4 + 3] = 255
          depth[p] = z
        }
      }
    }
  })
  // Quantize once after depth and alpha tests, on the same pixel grid as the shader.
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const p = (y * width + x) * 4
      if (!pixels[p + 3]) continue
      // WebGL measures the row from the bottom of the frame.
      const offset = psxDither[((height - 1 - y) % 4) * 4 + x % 4]
      for (let c = p; c < p + 3; c++) {
        const level = Math.max(0, Math.min(255, pixels[c] + offset)) >> 3
        pixels[c] = Math.round(level * 255 / 31)
      }
    }
  }
  ctx.putImageData(image, 0, 0)
}

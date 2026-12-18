import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Group, Mesh, MeshBasicMaterial, OrthographicCamera, PlaneGeometry } from 'three'
import { paintPoster } from '../src/art/poster.ts'

test('the static mascot uses a repeating 4×4 PSX dither and keeps its transparent margins', () => {
  const width = 10, height = 8
  let pixels
  const context = {
    createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }),
    putImageData: image => { pixels = image.data },
  }
  const camera = new OrthographicCamera(-5, 5, 4, -4, 1, 10)
  camera.position.z = 5
  const group = new Group()
  const plate = new Mesh(new PlaneGeometry(8, 8), new MeshBasicMaterial({ color: 0x8100ff }))
  plate.position.x = -1
  group.add(plate)
  paintPoster({ width, height, getContext: () => context }, group, camera)

  // Red 129 crosses the 5-bit threshold for offsets below -1. Green and blue stay saturated.
  const tile = [[132, 132, 132, 123], [123, 132, 123, 132],
    [132, 123, 132, 132], [123, 132, 123, 132]]
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const p = (y * width + x) * 4
      const expected = x < 8 ? [tile[y % 4][x % 4], 0, 255, 255] : [0, 0, 0, 0]
      assert.deepEqual([...pixels.slice(p, p + 4)], expected, `pixel (${x}, ${y})`)
    }
  }
})

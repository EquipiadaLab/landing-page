import type { Material } from 'three'

// A single pixel grid for the close-up, the flight and the software-rendered poster.
// Keep the camera's 12:11 aspect ratio and the same pixel pitch on both axes.
export const mascotRaster = { width: 312, height: 286 }
export const psxDither = [
  -4,  0, -3,  1,
   2, -2,  3, -1,
  -3,  1, -4,  0,
   3, -1,  2, -2,
] as const

// Apply the console's ordered 4×4 pattern to the display colors before
// truncating to RGB555. Keep it locked to the raster as the model turns.
export function pixelFinish(material: Material) {
  material.onBeforeCompile = shader => {
    shader.uniforms.psxDither = { value: psxDither }
    shader.fragmentShader = 'uniform float psxDither[16];\n' + shader.fragmentShader
    shader.fragmentShader = shader.fragmentShader.replace('#include <dithering_fragment>', `
      ivec2 cell = ivec2(gl_FragCoord.xy) % 4;
      float offset = psxDither[cell.y * 4 + cell.x];
      vec3 rgb8 = floor(gl_FragColor.rgb * 255.0 + 0.5);
      gl_FragColor.rgb = floor(clamp(rgb8 + offset, 0., 255.) / 8.) / 31.;
    `)
  }
}

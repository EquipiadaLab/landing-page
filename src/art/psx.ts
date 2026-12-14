import type { Material } from 'three'

// Preserve the studio palette, but give each surface a 15-bit, ordered-dither finish.
export function pixelFinish(material: Material) {
  material.onBeforeCompile = shader => {
    shader.fragmentShader = shader.fragmentShader.replace('#include <dithering_fragment>', `
      vec2 p = mod(floor(gl_FragCoord.xy), 2.0);
      float dither = (p.x * 2.0 + p.y * 3.0 - 4.0 * p.x * p.y - 1.5) * 0.23;
      gl_FragColor.rgb = floor(clamp(gl_FragColor.rgb, 0., 1.) * 31. + 0.5 + dither) / 31.;
    `)
  }
}

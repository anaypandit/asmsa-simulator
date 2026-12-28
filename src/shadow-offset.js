import { ShaderChunk } from 'three'

// The visible face of a two-sided panel can point either way. Three
// applies the normal bias before rasterization, so an inverted panel
// samples behind itself and draws dark stripes. For an orthographic
// sun, the third row of its shadow matrix gives the depth gradient.
// Offset toward the sun, preserving the original slope and magnitude.
// Front-facing geometry, texture coordinates and lighting stay intact.
const offset = 'shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias'
export const doubleShadow = ShaderChunk.shadowmap_vertex.replace(
  offset,
  offset + ' * (((directionalShadowMatrix[ i ] * vec4(shadowWorldNormal,0.)).z>0.) ? -1. : 1.)',
)
export function shadowBothSides(material) {
  if (material.isMeshBasicMaterial || material.isShaderMaterial) return
  const key = material.customProgramCacheKey()
  const prepare = material.onBeforeCompile
  material.customProgramCacheKey = () => key + '-two-sided-sun'
  material.onBeforeCompile = function (shader, renderer) {
    prepare.call(this, shader, renderer)
    shader.vertexShader = shader.vertexShader.replace('#include <shadowmap_vertex>', doubleShadow)
  }
}

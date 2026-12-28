import * as T from 'three'

// Blend the light left by each soft volume into the room's visibility
// channel. This is red on compact displays and alpha elsewhere. Preserve
// the other three channels of screen reflections on desktop.
export function shadowLayer(limit, compact, uniforms, vertexShader, fragmentShader) {
  const material = new T.ShaderMaterial({
    uniforms,
    vertexShader,
    fragmentShader,
    side: T.BackSide,
    transparent: true,
    depthWrite: false,
    depthTest: false,
    toneMapped: false,
    blending: T.CustomBlending,
    blendSrc: T.ZeroFactor,
    blendDst: compact ? T.SrcAlphaFactor : T.OneFactor,
    blendSrcAlpha: T.ZeroFactor,
    blendDstAlpha: T.SrcAlphaFactor,
  })
  const layer = new T.InstancedMesh(new T.BoxGeometry(2, 2, 2), material, limit)
  layer.setColorAt(0, new T.Color())
  layer.instanceMatrix.setUsage(T.DynamicDrawUsage)
  layer.instanceColor.setUsage(T.DynamicDrawUsage)
  layer.frustumCulled = false
  layer.count = 0
  return layer
}

export function updateLayer(layer) {
  layer.visible = layer.count > 0
  if (!layer.visible) return
  for (const attribute of [layer.instanceMatrix, layer.instanceColor]) {
    attribute.clearUpdateRanges()
    attribute.addUpdateRange(0, layer.count * attribute.itemSize)
    attribute.needsUpdate = true
  }
}
export function disposeLayer(layer) {
  layer.material.dispose()
  layer.geometry.dispose()
  layer.dispose()
}

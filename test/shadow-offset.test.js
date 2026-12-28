import test from 'node:test'
import assert from 'node:assert/strict'
import {
  ShaderChunk,
  ShaderLib,
  ShaderMaterial,
  MeshBasicMaterial,
  MeshLambertMaterial,
  DoubleSide,
} from 'three'
import { doubleShadow, shadowBothSides } from '../src/shadow-offset.js'

test('Two-sided surfaces keep existing material hooks and sample the lit side of the sun shadow', () => {
  const mat = new MeshLambertMaterial({ side: DoubleSide })
  mat.customProgramCacheKey = () => 'bricks'
  let ran = false
  const shader = { vertexShader: ShaderLib.lambert.vertexShader }
  const renderer = {}
  mat.onBeforeCompile = function (s, r) {
    assert.equal(this, mat)
    assert.equal(r, renderer)
    ran = true
    s.vertexShader += '\n// existing vertex effect'
  }
  shadowBothSides(mat)
  mat.onBeforeCompile(shader, renderer)
  assert.ok(ran)
  assert.equal(mat.customProgramCacheKey(), 'bricks-two-sided-sun')
  assert.notEqual(doubleShadow, ShaderChunk.shadowmap_vertex)
  assert.ok(shader.vertexShader.includes(doubleShadow))
  assert.match(shader.vertexShader, /directionalShadowMatrix\[ i \] \* vec4\(shadowWorldNormal/)
  assert.doesNotMatch(shader.vertexShader, /#include <shadowmap_vertex>/)
  assert.ok(shader.vertexShader.endsWith('// existing vertex effect'))
  for (const bypass of [new MeshBasicMaterial(), new ShaderMaterial()]) {
    const before = bypass.onBeforeCompile
    shadowBothSides(bypass)
    assert.equal(bypass.onBeforeCompile, before)
  }
})

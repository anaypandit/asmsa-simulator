import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { avatar } from '../src/avatar.js'
import { clothing } from '../src/character-material.js'
import { peopleLight } from '../src/interior/people-light.js'
import { contactShadows } from '../src/interior/contacts.js'
import { indoorViews, photoPlace } from '../src/interior/viewpoints.js'
import { visitors } from '../src/interior/visitors.js'
import { setViewpoint } from '../src/viewpoints.js'
import { sole } from '../src/stride.js'

test('A dressed figure uses the active room lighting and releases the old textures', () => {
  const light = peopleLight(),
    mat = clothing()
  const outdoor = mat.customProgramCacheKey()
  light.attach(mat)
  assert.notEqual(mat.customProgramCacheKey(), outdoor)
  const shader = { ...T.ShaderLib.lambert, uniforms: {} }
  mat.onBeforeCompile(shader)
  const u = shader.uniforms
  assert.ok(u.weaveMap.value.isTexture)
  assert.ok(shader.vertexShader.indexOf('roomPoint=') > shader.vertexShader.indexOf('<skinning_vertex>'))
  assert.match(shader.fragmentShader, /figureIrradiance\(roomPoint,faceNormal\)/)
  assert.match(shader.fragmentShader, /avatarCoverage/)
  for (const offset of [0, 4.37, -3.1]) {
    const floor = {
      lightOffset: { value: offset },
      interiorDay: { value: 0.82 },
      lightVolume: { value: new T.Data3DTexture() },
      diffuseReturn: { value: new T.DataTexture() },
      volumeOrigin: { value: new T.Vector3() },
      volumeScale: { value: new T.Vector3(0.02, 0.2, 0.03) },
      windowTint: { value: new T.Color('#ffffd7') },
    }
    light.use(floor)
    for (const [name, v] of Object.entries(floor)) assert.equal(u[name].value, v.value)
    floor.interiorDay.value = 0.044
    assert.equal(u.interiorDay.value, 0.044)
    light.use(null)
    for (const name of Object.keys(floor)) assert.equal(u[name].value, undefined)
    floor.lightVolume.value.dispose()
    floor.diffuseReturn.value.dispose()
  }
  mat.dispose()
})

function capture(field, compact, eye) {
  let saved
  const renderer = {
    autoClear: true,
    render(scene, camera) {
      assert.equal(this.autoClear, false)
      assert.equal(camera, eye)
      const active = scene.children.filter((m) => m.visible)
      assert.equal(active.length, 1)
      const [mesh] = active
      assert.ok(mesh.isInstancedMesh)
      assert.equal(mesh.material.blendDst, compact ? T.SrcAlphaFactor : T.OneFactor)
      assert.equal(mesh.material.blendDstAlpha, T.SrcAlphaFactor)
      assert.equal(mesh.material.depthWrite, false)
      assert.ok(mesh.count <= mesh.instanceMatrix.count)
      saved = Array.from({ length: mesh.count }, (_, i) => {
        const m = new T.Matrix4(),
          c = new T.Color()
        mesh.getMatrixAt(i, m)
        mesh.getColorAt(i, c)
        assert.ok(m.determinant() > 0 && c.r > 0 && c.r <= 1)
        return { point: new T.Vector3().setFromMatrixPosition(m), weight: c.r }
      })
    },
  }
  field.draw(renderer, eye)
  assert.equal(renderer.autoClear, true)
  return saved
}

test('Shoe shadows follow the skinned soles on separate steps and lift on a jump', () => {
  const actor = avatar(),
    field = contactShadows(false, {}),
    eye = new T.PerspectiveCamera()
  for (const jump of [0, 0.47]) {
    field.clear()
    const p = { x: 4, z: 6, face: 1.71, jump }
    actor.root.position.set(p.x, 2 + jump, p.z)
    actor.root.rotation.y = p.face
    actor.animate(1, null, jump, false, (x) => (x < 0 ? 0 : 0.163))
    field.player(actor, p, 2)
    actor.root.updateMatrixWorld(true)
    const layer = capture(field, false, eye)
    assert.equal(layer.length, 5)
    const feet = layer.filter((a) => a.weight > 0.7).map((a) => a.point)
    assert.equal(feet.length, 2)
    for (const [i, { foot }] of actor.sides.entries()) {
      const center = new T.Vector3(0, -sole + 0.006, 0.048).applyMatrix4(foot.matrixWorld)
      assert.ok(feet[i].distanceTo(center) < 0.00001)
    }
    if (!jump) assert.ok(feet[1].y - feet[0].y > 0.145)
    else {
      assert.ok(layer[0].weight < 0.25)
      assert.ok(feet.every((pt) => pt.y > 2.24))
    }
    const failed = {
      autoClear: true,
      render() {
        throw Error('interrupted frame')
      },
    }
    assert.throws(() => field.draw(failed, eye), /interrupted frame/)
    assert.equal(failed.autoClear, true)
    assert.deepEqual(capture(field, false, eye), layer)
  }
  field.dispose()
  assert.equal(capture(field, false, eye), undefined)
  actor.root.geometry.dispose()
  actor.root.skeleton.dispose()
  actor.root.material.dispose()
})

test('Only visible visitors leave contact shadows on seats, platforms and floors', () => {
  for (const compact of [false, true]) {
    const crowd = visitors(compact, peopleLight()),
      field = contactShadows(compact, {}),
      scene = new T.Scene()
    const eye = new T.PerspectiveCamera(66, 1.625, 0.038, 184)
    for (const key of ['union', 'ensemble', 'cafe', 'serving']) {
      const shot = indoorViews.find((s) => s.code === key)
      const place = photoPlace(shot)
      setViewpoint(eye, shot)
      field.clear()
      crowd.update(scene, place, eye, 2, true, field)
      scene.updateMatrixWorld(true)
      const shadows = capture(field, compact, eye)
      assert.ok(shadows?.length >= 5, key)
      const shoes = shadows.filter((s) => s.weight > 0.7)
      assert.equal(shoes.length % 2, 0)
      assert.ok(shoes.length <= (compact ? 24 : 48))
      if (key === 'union') {
        const seats = shadows.filter((s) => s.weight > 0.5 && s.weight < 0.7)
        assert.equal(seats.length, shoes.length / 2)
        assert.ok(seats.every((s) => s.point.y > 0.44 && s.point.y < 0.51))
        assert.ok(shoes.every((s) => Math.abs(s.point.y) < 0.023))
      }
      for (const batch of scene.children) {
        const finish = batch.geometry.attributes.finish
        assert.ok(finish.array.includes(1) && finish.array.includes(2) && finish.array.includes(3))
      }
      field.clear()
      crowd.update(scene, place, eye, 3, false, field)
      assert.equal(capture(field, compact, eye), undefined)
    }
    field.dispose()
    crowd.dispose()
  }
})

test('The outdoor walker and passersby use different layouts for the player shadow sampler', async () => {
  // No WebGL or actual canvas is needed to assemble both shader variants.
  const { evening } = await import('../src/illumination.js')
  const { playerShadow } = await import('../src/player-shadow.js')
  const scene = new T.Scene()
  const actor = new T.Mesh(new T.BufferGeometry(), clothing())
  const other = new T.Mesh(new T.BufferGeometry(), clothing())
  scene.add(other)
  const light = playerShadow(null, scene, actor, true)
  assert.equal(actor.material.customProgramCacheKey(), other.material.customProgramCacheKey())
  const previous = globalThis.document
  const gradient = () => ({ addColorStop() {} })
  const ctx = {
    createLinearGradient: gradient,
    createRadialGradient: gradient,
    fillRect() {},
    translate() {},
    rotate() {},
    beginPath() {},
    moveTo() {},
    lineTo() {},
    fill() {},
  }
  try {
    globalThis.document = { createElement: () => ({ getContext: () => ctx }) }
    evening(scene, true, light)
  } finally {
    if (previous === undefined) delete globalThis.document
    else globalThis.document = previous
  }
  const programs = [actor, other].map(({ material }) => {
    const shader = { ...T.ShaderLib.lambert, uniforms: {} }
    material.onBeforeCompile(shader)
    assert.ok(shader.uniforms.massMap.value.isData3DTexture)
    assert.ok(shader.uniforms.weaveMap.value.isDataTexture)
    return { key: material.customProgramCacheKey(), shadow: shader.uniforms.actorDepth }
  })
  assert.equal(programs[0].shadow, undefined)
  assert.ok(programs[1].shadow.value.isDepthTexture)
  assert.notEqual(programs[0].key, programs[1].key)
  for (const mesh of [actor, other]) {
    mesh.material.dispose()
    mesh.geometry.dispose()
  }
})

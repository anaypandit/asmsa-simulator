import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { supportField, supportBatch } from '../src/interior/supports.js'
import { contactShadows } from '../src/interior/contacts.js'
import { indoorViews, photoPlace } from '../src/interior/viewpoints.js'
import { sightLines, viewCone } from '../src/interior/sight.js'
import { setViewpoint } from '../src/viewpoints.js'

const piece = {
  kind: 'box',
  room: 'lab',
  x: 0,
  y: 1,
  z: -1.5,
  w: 0.18,
  h: 0.23,
  d: 0.29,
  mat: 'oak #8c7e57',
  a: 1.1,
}
const eye = new T.PerspectiveCamera(64, 1.7, 0.06, 42)
eye.position.set(0, 1, 0)
eye.updateMatrixWorld()

function patches(mesh) {
  assert.ok(mesh.isInstancedMesh && mesh.count > 0)
  assert.equal(mesh.material.blendDstAlpha, T.SrcAlphaFactor)
  assert.equal(mesh.material.depthWrite, false)
  assert.equal(mesh.material.depthTest, false)
  assert.equal(mesh.material.side, T.BackSide)
  assert.ok(mesh.count <= mesh.instanceMatrix.count)
  for (const attr of [mesh.instanceMatrix, mesh.instanceColor]) {
    assert.deepEqual(attr.updateRanges, [{ start: 0, count: mesh.count * attr.itemSize }])
  }
  return Array.from({ length: mesh.count }, (_, i) => {
    const m = new T.Matrix4(),
      c = new T.Color()
    mesh.getMatrixAt(i, m)
    mesh.getColorAt(i, c)
    const xyz = new T.Vector3().setFromMatrixPosition(m)
    assert.ok(m.elements.every(Number.isFinite))
    assert.ok(c.r > 0 && c.r <= 0.531 && c.g >= 0 && c.b > 0 && c.b <= 0.0191)
    return { m, xyz, c }
  })
}

test('Supports follow open rooms and omit wall shells, lamps, panes and slanted fixtures', () => {
  const field = supportField()
  for (const excluded of [
    { shell: true },
    { room: null },
    { kind: 'reflector' },
    { pitch: 0.8 },
    { roll: 0.98 },
    { mat: 'glow #ffffff' },
    { mat: 'view #dddddd' },
    { mat: 'glass #abcabc' },
    { w: 5 },
    { w: 0.005 },
    { h: 0.002 },
    { y: 4 },
  ]) {
    field.insert({ ...piece, ...excluded }, piece.room)
  }
  const stack = { ...piece, layer: 1, room: 'balcony' }
  field.insert(stack, 'auditorium')
  field.insert(piece, piece.room)
  field.select(new Set(['lab']))
  assert.deepEqual(field.active.flat(), [piece])
  field.select(new Set(['auditorium']))
  assert.deepEqual(field.active.flat(), [stack])
  field.select([])
  assert.equal(field.active.length, 0)
  // An open space with no room selector remains visible from the floor above.
  field.insert(stack, undefined)
  field.select([])
  assert.deepEqual(field.active.flat(), [stack])
})

test('The contact patch turns with the object, stays at the base and fades out of range', () => {
  const field = supportField()
  field.insert(piece, 'lab')
  field.insert({ ...piece, z: 3 }, 'lab')
  field.insert({ ...piece, z: -1, x: -4 }, 'lab')
  field.select(['lab'])
  for (const compact of [true, false]) {
    const { layer, update, dispose } = supportBatch(compact, {})
    update(field, eye)
    const [{ m, xyz, c }] = patches(layer)
    assert.equal(layer.count, 1)
    assert.equal(c.g, 0)
    assert.ok(xyz.distanceTo(new T.Vector3(0, 1 - piece.h / 2, piece.z)) < 0.000001)
    assert.ok(Math.abs(Math.atan2(m.elements[8], m.elements[10]) - piece.a) < 0.00001)
    const pad = m.elements[5]
    assert.ok(Math.abs(new T.Vector3().setFromMatrixColumn(m, 0).length() - pad - piece.w / 2) < 1e-6)
    const isolated = supportField()
    isolated.insert(piece, piece.room)
    isolated.select([piece.room])
    const far = eye.clone()
    far.position.z = compact ? 5.4 : 10.6
    far.updateMatrixWorld()
    update(isolated, far)
    assert.ok(patches(layer)[0].c.r < c.r * 0.38)
    far.position.z = 18
    far.updateMatrixWorld()
    update(isolated, far)
    assert.equal(layer.count, 0)
    assert.equal(layer.visible, false)
    dispose()
  }
})

test('A mug on a twin-room shelf shades that shelf with visitors off in both render paths', () => {
  const shot = indoorViews.find((q) => q.code === 'twin')
  const { model } = photoPlace(shot)
  const camera = new T.PerspectiveCamera()
  setViewpoint(camera, shot)
  camera.updateMatrixWorld()
  const field = supportField()
  const mug = model.pieces.find(
    (p) => p.room === shot.room && p.kind === 'cylinder' && p.mat === 'glaze #ece8df',
  )
  assert.ok(mug)
  const base = new T.Vector3(mug.x, mug.y - mug.h * 0.5, mug.z)
  assert.ok(base.y > 0.95)
  const shelf = model.pieces.find(
    (p) =>
      p.room === mug.room &&
      p.kind === 'box' &&
      p.w > 0.38 &&
      Math.abs(p.x - mug.x) < p.w * 0.5 &&
      Math.abs(p.z - mug.z) < p.d * 0.5 &&
      Math.abs(p.y + p.h * 0.5 - base.y) < 0.003,
  )
  assert.ok(shelf)
  for (const p of model.pieces) if (!p.layer) field.insert(p, p.room)
  const { rooms } = sightLines(model)(...viewCone(camera))
  for (const compact of [true, false]) {
    field.select(rooms)
    const shadows = contactShadows(compact, {})
    let calls = 0
    const renderer = {
      autoClear: true,
      render(scene) {
        assert.equal(this.autoClear, false)
        const visible = scene.children.filter((m) => m.visible)
        assert.equal(visible.length, 1)
        const [mesh] = visible
        assert.equal(mesh.material.blendDst, compact ? T.SrcAlphaFactor : T.OneFactor)
        const at = patches(mesh).filter((p) => p.xyz.distanceTo(base) < 0.00001)
        assert.equal(at.length, 1)
        assert.ok(Math.abs(at[0].c.g - mug.w * 0.5) < 1e-6)
        calls++
      },
    }
    shadows.draw(renderer, camera, field)
    assert.equal(renderer.autoClear, true)
    field.select([])
    shadows.draw(renderer, camera, field)
    shadows.draw(renderer, camera)
    assert.equal(calls, 1)
    shadows.dispose()
  }
})

test('A tire rests across its tread and a loose sprocket lies flat on the work surface', () => {
  const field = supportField()
  const bench = 0.751
  const horizontal = { ...piece, kind: 'cylinder', h: 0.032, w: 0.11, d: 0.11, y: bench + 0.055 }
  const tire = { ...horizontal, roll: Math.PI / 2 }
  const axle = { ...horizontal, pitch: Math.PI / 2 }
  const gear = {
    ...piece,
    kind: 'gear',
    w: 0.098,
    h: 0.098,
    d: 0.023,
    y: bench + 0.0115,
    pitch: Math.PI / 2,
  }
  for (const p of [tire, axle, gear]) field.insert(p, 'lab')
  field.select(['lab'])
  const supports = field.active.flat()
  assert.equal(supports.length, 3)
  for (const q of supports) assert.ok(Math.abs(q.y - q.h / 2 - bench) < 1e-6)
  assert.equal(supports[0].w, tire.h)
  assert.equal(supports[1].d, axle.h)
  assert.equal(supports[2].d, gear.h)
  assert.equal(supports[2].kind, 'cylinder')
  assert.equal(gear.pitch, Math.PI / 2)
})

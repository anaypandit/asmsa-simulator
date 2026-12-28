import test from 'node:test'
import assert from 'node:assert/strict'
import { PerspectiveCamera, Scene, Vector2, Vector3 } from 'three'
import { visitors } from '../src/interior/visitors.js'
import { seatedActor } from '../src/interior/visitors-pose.js'
import { tailor } from '../src/character-mesh.js'
import { settleHair } from '../src/character-head.js'
import { gazeOffset, closeFaces, copyFigure } from '../src/character-detail.js'
import { clothing } from '../src/character-material.js'
import { setViewpoint } from '../src/viewpoints.js'
import { indoorViews, photoPlace } from '../src/interior/viewpoints.js'

function skin(mesh, inspect) {
  const g = mesh.geometry
  const b = mesh.skeleton.bones
  const pos = new Vector3()
  const roots = new Set()
  const { skinIndex, skinWeight } = g.attributes
  for (const i of new Set(g.index.array.subarray(0, g.drawRange.count))) {
    assert.ok(i < skinIndex.count)
    assert.ok(skinIndex.getX(i) < b.length && skinIndex.getY(i) < b.length)
    assert.ok(Math.abs(skinWeight.getX(i) + skinWeight.getY(i) - 1) < 1e-6)
    const bone = b[skinIndex.getX(i)]
    mesh.getVertexPosition(i, pos)
    assert.ok(Number.isFinite(pos.lengthSq()))
    if (bone.name === 'Eyelids') roots.add(bone)
    inspect?.(i, bone, pos)
  }
  return roots
}

test('Each visible visitor has one face regardless of the lens, floor or graphics setting', () => {
  for (const compact of [true, false]) {
    const crowd = visitors(compact)
    const scene = new Scene()
    const eye = new PerspectiveCamera(62, 1.5, 0.038, 184)
    const allocations = new Set()
    let disposed = 0
    for (const code of [
      'study',
      'painting',
      'drawing',
      'strings',
      'ensemble',
      'serving',
      'library',
      'study',
    ]) {
      const shot = indoorViews.find((v) => v.code === code)
      const place = photoPlace(shot)
      setViewpoint(eye, shot)
      crowd.update(scene, place, eye, 2, true)
      scene.updateMatrixWorld(true)
      let nearby = 0
      for (const group of scene.children) {
        if (!group.visible || group.name.includes('strings')) continue
        const base = skin(group)
        const detail = group.getObjectByName('Nearby faces')
        if (!detail?.visible) continue
        assert.equal(detail.skeleton, group.skeleton)
        assert.equal(detail.material, group.material)
        const g = detail.geometry
        if (!allocations.has(g)) {
          allocations.add(g)
          g.addEventListener('dispose', () => disposed++)
        }
        const heads = skin(detail)
        assert.ok(heads.size > 0 && heads.size <= (compact ? 2 : 3))
        assert.ok(g.drawRange.count <= g.index.count)
        assert.ok(g.drawRange.count / 3 < 15000 * heads.size)
        for (const eyeJoint of heads) assert.ok(!base.has(eyeJoint))
        nearby += heads.size
      }
      if (code === 'study' || code === 'strings') assert.equal(nearby, 2)
      if (code === 'painting') assert.ok(nearby >= 1)
      if (code === 'study') {
        const detail = scene.getObjectByName('Nearby faces')
        const shape = detail.geometry.attributes.position
        const before = shape.version
        const offsets = detail.geometry.attributes.eyeOffset
        const frame = offsets.array.slice()
        crowd.update(scene, place, eye, 4, true)
        assert.equal(shape.version, before, 'Animation retains the existing vertex positions')
        assert.ok(offsets.array.some((v, i) => v !== frame[i]))
        assert.ok(offsets.array.some((v) => v < -45))
      }
    }
    crowd.dispose()
    assert.ok(allocations.size)
    assert.equal(disposed, allocations.size)
  }
})

test('Close details respond to zoom and framing without flickering or touching the original rig', () => {
  const fabric = tailor(true)
  const actor = seatedActor(fabric, 0)
  const { mesh } = fabric.finish(clothing())
  const update = closeFaces(mesh, [actor], 1)
  const eye = new PerspectiveCamera(60, 1.4, 0.03, 100)
  const range = actor.rig.portrait
  const src = mesh.geometry.index.array
  const dest = src.slice()
  const n = copyFigure(dest, src, 0, actor, actor.last, true)
  assert.equal(n, actor.last - (range.last - range.first))
  assert.deepEqual(
    dest.slice(0, n),
    new src.constructor([...src.slice(0, range.first), ...src.slice(range.last, actor.last)]),
  )
  assert.equal(copyFigure(dest, src, 0, actor, actor.last, false), actor.last)
  assert.deepEqual(dest, src)
  eye.position.set(0, 1.62, 12)
  assert.equal(update(1, eye), 0)
  assert.ok(!mesh.getObjectByName('Nearby faces'))
  eye.zoom = 4
  eye.updateProjectionMatrix()
  assert.equal(update(1, eye), 1)
  const detail = mesh.getObjectByName('Nearby faces')
  eye.zoom = 1
  eye.updateProjectionMatrix()
  eye.position.z = 4.5
  assert.equal(update(1, eye), 1)
  eye.position.z = 6
  assert.equal(update(1, eye), 0)
  assert.equal(detail.geometry.drawRange.count, 0)
  eye.position.z = 4.5
  assert.equal(update(1, eye), 0)
  eye.position.z = 2
  assert.equal(update(1, eye), 1)
  eye.setViewOffset(1920, 1080, 0, 0, 400, 400)
  assert.equal(update(1, eye), 0)
  eye.clearViewOffset()
  eye.rotation.y = Math.PI
  assert.equal(update(1, eye), 0)
  eye.rotation.y = 0
  assert.equal(update(0, eye), 0)
  assert.equal(mesh.getObjectByName('Nearby faces'), detail)
  mesh.geometry.dispose()
  mesh.material.dispose()
  mesh.skeleton.dispose()
  assert.equal(detail.parent, null)
})

test('Visitors track their own screen or page and the hair follows the head above the hood', () => {
  const seats = photoPlace(indoorViews.find((v) => v.code === 'study')).model.seats.filter(
    (v) => v.room === 'lift3',
  )
  const reference = new Vector3(),
    line = new Vector3(),
    point = new Vector3()
  const gaze = new Vector2()
  const collar = new Vector3()
  for (const [index, seat, activity, centre] of [
    [3, 0, 'phone', [0, 0.787, 0.337]],
    [4, 3, 'type', [-0.026, 0.736, 0.401]],
    [5, 2, 'page', [0, 0.827, 0.312]],
  ]) {
    const actor = seatedActor(tailor(true), index)
    const { rig } = actor
    for (let t = 0; t < 16; t += 0.139) {
      actor.pose({ seat: seats[seat], activity, floor: 0 }, t)
      settleHair(rig)
      rig.origin.updateMatrixWorld(true)
      const offset = gazeOffset(rig, gaze)
      reference.fromArray(centre)
      if (activity === 'page') {
        assert.ok(Math.abs(rig.fixation.x) < 0.076, 'Eyes stay inside the printed spread')
        reference.x = rig.fixation.x
      }
      rig.head
        .worldToLocal(rig.origin.localToWorld(reference))
        .sub(point.set(0, 0.096, 0.082))
        .normalize()
      line.set(offset.x, offset.y, Math.sqrt(121 - offset.lengthSq()))
      assert.ok(
        line.angleTo(reference) < 0.02,
        activity + ' at ' + t + ' misses by ' + line.angleTo(reference),
      )
      if (!rig.tie) continue
      point.set(0.033, 1.448, -0.157).sub(rig.tie.station)
      rig.chest.worldToLocal(rig.tie.localToWorld(point)).add(rig.chest.station)
      for (let i = -6; i <= 6; i++) {
        const a = Math.PI + 0.2 * i
        collar.set(
          0.117 * Math.sin(a),
          1.458 - 0.041 * Math.cos(a) + 0.025 * Math.sin(a) ** 2,
          -0.028 + 0.124 * Math.cos(a),
        )
        assert.ok(collar.distanceTo(point) > 0.051)
      }
    }
  }
})

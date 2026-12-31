import test from 'node:test'
import assert from 'node:assert/strict'
import { PerspectiveCamera, Scene, Vector3 } from 'three'
import { visitors } from '../src/interior/visitors.js'
import { indoorViews, photoPlace } from '../src/interior/viewpoints.js'
import { seatedActor } from '../src/interior/visitors-pose.js'
import { tailor } from '../src/character-mesh.js'
import { closeFaces } from '../src/character-detail.js'
import { clothing } from '../src/character-material.js'

test('A face can take priority over a nearer back of a head within the projected size budget', () => {
  const fabric = tailor(true)
  const actors = [seatedActor(fabric, 0), seatedActor(fabric, 1)]
  const { mesh } = fabric.finish(clothing())
  const update = closeFaces(mesh, actors, 1)
  const eye = new PerspectiveCamera(40, 1.5, 0.038, 184)
  eye.position.set(0, 1.63, 6.4)
  const [near, far] = actors.map((a) => a.rig)
  near.origin.position.set(-0.63, 0, 2.8)
  far.origin.position.set(0.92, 0, 1)
  near.origin.rotation.y = Math.PI
  assert.equal(update(1, eye), 1)
  assert.equal(update(3, eye), 2)
  far.origin.rotation.y = Math.PI
  assert.equal(update(3, eye), 1)
  far.origin.rotation.y = 0
  far.origin.position.z = -2
  assert.equal(update(3, eye), 1, 'a very small head keeps its distant mesh')
  mesh.geometry.dispose()
  mesh.skeleton.dispose()
  mesh.material.dispose()
})

test('The eyelids follow the eyes while a listener keeps both lips still', () => {
  const fabric = tailor(true)
  const actor = seatedActor(fabric, 0)
  const { mesh } = fabric.finish(clothing())
  const update = closeFaces(mesh, [actor], 1)
  const eye = new PerspectiveCamera(57, 1.5, 0.038, 184)
  eye.position.set(0, 1.62, 2)
  actor.rig.fixation = new Vector3(0.06, 0.74, 0.44)
  assert.equal(update(1, eye), 1)
  const g = mesh.getObjectByName('Nearby faces').geometry
  const { finish, eyeOffset, skinIndex } = g.attributes
  let lid = 0,
    iris = 0
  for (const i of new Set(g.index.array.subarray(0, g.drawRange.count))) {
    if (skinIndex.getX(i) === actor.rig.eyes.slot) {
      assert.ok(eyeOffset.getY(i) < -45)
      if (finish.getX(i) === 3) iris++
      else lid++
    } else {
      assert.equal(eyeOffset.getX(i), 0)
      assert.equal(eyeOffset.getY(i), 0)
    }
  }
  assert.ok(iris > 0 && lid > 0)
  mesh.geometry.dispose()
  mesh.skeleton.dispose()
  mesh.material.dispose()
})

test('A speaking instructor pauses with the scene clock and keeps the same mesh', () => {
  const place = photoPlace(indoorViews.find((s) => s.code === 'trig'))
  const seat = place.model.seats.find((s) => s.room === place.room.id && s.style === 'instructor')
  const eye = new PerspectiveCamera(61, 1.5, 0.038, 184)
  eye.position.set(seat.x + Math.sin(seat.a) * 2.55, 1.62, seat.z + Math.cos(seat.a) * 2.55)
  eye.lookAt(seat.x, 1.62, seat.z)
  eye.updateMatrixWorld()
  for (const compact of [true, false]) {
    const crowd = visitors(compact)
    const scene = new Scene()
    const draw = (t) => crowd.update(scene, place, eye, t, true)
    draw(0.05)
    const mesh = scene.getObjectByName('Nearby faces')
    const g = mesh.geometry
    const { eyeOffset, position, skinIndex, finish } = g.attributes
    const shape = position.version
    const frame = eyeOffset.version
    const jaw = []
    for (const i of new Set(g.index.array.subarray(0, g.drawRange.count))) {
      const joint = mesh.skeleton.bones[skinIndex.getX(i)]
      if (
        joint.name !== 'Head' ||
        finish.getX(i) !== 1 ||
        position.getZ(i) < 0.08 ||
        position.getY(i) < 1.526 ||
        position.getY(i) > 1.576
      )
        continue
      let root = joint
      while (root.parent && root.name !== 'Origin') root = root.parent
      if (root.position.x === seat.x && root.position.z === seat.z) jaw.push(i)
      else assert.equal(eyeOffset.getX(i), 0)
    }
    assert.ok(jaw.length > 0)
    const opening = eyeOffset.getX(jaw[0])
    assert.ok(opening > 0 && opening <= 7 * 16)
    assert.ok(jaw.every((i) => eyeOffset.getX(i) === opening && eyeOffset.getY(i) === 0))
    draw(0.05)
    assert.equal(eyeOffset.version, frame)
    draw(2.15)
    assert.ok(jaw.every((i) => eyeOffset.getX(i) === 0))
    draw(0.05)
    assert.ok(jaw.every((i) => eyeOffset.getX(i) === opening))
    assert.equal(mesh.geometry, g)
    assert.equal(position.version, shape)
    crowd.dispose()
  }
})

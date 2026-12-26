import test from 'node:test'
import assert from 'node:assert/strict'
import { PerspectiveCamera, Scene, Vector3 } from 'three'
import { buildingById } from '../src/interior/catalog.js'
import { buildLevel } from '../src/interior/level.js'
import { visitors } from '../src/interior/visitors.js'

function enter(id, level) {
  const building = buildingById(id)
  const floor = building.floors.find((f) => f.id === level)
  return { building, floor, ...buildLevel(floor), p: { x: -999, z: 999 }, eyeMode: true }
}

// Outside the floor plan the portal traversal includes every room. This
// lets us inspect the whole batch, including people behind closed doors.
function overview() {
  const eye = new PerspectiveCamera(66, 1.6, 0.038, 184)
  eye.position.set(-999, 1.6, 999)
  return eye
}

// Walk only the active indices. Hidden skeletons can still have transforms
// from the previous floor, including other rooms at the same coordinates.
function occupants(mesh, place) {
  const { geometry, skeleton } = mesh
  const { position, skinIndex } = geometry.attributes
  const roots = skeleton.bones.map((b) => {
    while (b.parent !== mesh) b = b.parent
    return b
  })
  const seats = new Map(),
    feet = new Set(),
    v = new Vector3()
  mesh.updateMatrixWorld(true)
  for (const i of new Set(geometry.index.array.subarray(0, geometry.drawRange.count))) {
    const joint = skinIndex.getX(i),
      root = roots[joint]
    if (!seats.has(root)) {
      const { x, z } = root.position
      const seat = place.model.seats.find((s) => s.x === x && s.z === z)
      assert.ok(seat && seat.y < 0.51, 'Visitor must use an existing seat away from the stage')
      assert.equal(root.rotation.y, seat.a)
      seats.set(root, seat)
    }
    if (position.getY(i) < 0.001 && skeleton.bones[joint].name === 'Heel') {
      const { x, z } = seats.get(root)
      mesh.getVertexPosition(i, v)
      assert.ok(Math.abs(v.y - place.nav.upright(x, z)) < 0.0001, 'Both soles should be flat on the floor')
      feet.add(joint)
    }
  }
  assert.equal(feet.size, 2 * seats.size)
  assert.equal(new Set(seats.values()).size, seats.size)
  return seats
}

test('A single bounded batch follows the active floor and only uses shared seating', () => {
  const eye = overview()
  for (const compact of [true, false]) {
    const people = visitors(compact)
    let mesh
    for (const [id, floor, rooms] of [
      ['student-center', 'residence-1', ['cafe', 's1hub']],
      ['student-center', 'residence-2', ['reading', 's2hub', 'n2hub']],
      ['cic', 'community', ['oaklawn', 'rehearsal']],
      ['auditorium', 'chapel', ['nave']],
      ['selig-hall', 'common', ['union']],
      ['academic-building', 'academic-1', ['a1-ceramics-0']],
    ]) {
      const scene = new Scene(),
        place = enter(id, floor)
      people.update(scene, place, eye, 1, true)
      mesh ??= scene.children[0]
      assert.ok(mesh.isSkinnedMesh && mesh.visible)
      assert.equal(scene.children.length, 1)
      assert.equal(mesh.parent, scene)
      assert.ok(mesh.geometry.index.count / 3 < (compact ? 18000 : 36000))
      const seats = occupants(mesh, place)
      assert.ok(seats.size <= (compact ? 6 : 12))
      assert.deepEqual(new Set([...seats.values()].map((s) => s.room)), new Set(rooms))
    }
    people.dispose()
    assert.equal(mesh.parent, null)
  }
})

test('Visitors are optional, animated in place and yield to the player and camera', () => {
  const people = visitors(false),
    scene = new Scene(),
    eye = overview()
  const place = enter('student-center', 'residence-1')
  people.update(scene, place, eye, 1, false)
  assert.equal(scene.children.length, 0)
  people.update(scene, place, eye, 1, true)
  const [mesh] = scene.children
  const [root, seat] = occupants(mesh, place).entries().next().value
  const head = root.getObjectByName('Head'),
    first = head.quaternion.clone()
  people.update(scene, place, eye, 2, true)
  assert.ok(first.angleTo(head.quaternion) > 0.001)
  assert.equal(occupants(mesh, place).get(root), seat)
  eye.position.set(seat.x, 1.6, seat.z)
  people.update(scene, place, eye, 3, true)
  assert.ok(!occupants(mesh, place).has(root))
  place.eyeMode = false
  place.p = { x: seat.x, z: seat.z - 1 }
  eye.position.z += 1
  people.update(scene, place, eye, 4, true)
  assert.ok(!occupants(mesh, place).has(root))
  people.update(scene, place, overview(), 5, false)
  assert.equal(mesh.visible, false)
  assert.equal(mesh.geometry.drawRange.count, 0)
  for (const [building, level] of [
    ['selig-hall', 'selig-1'],
    ['woodshop', 'woodshop-floor'],
    ['hospital-steps', 'main-history-1'],
  ]) {
    people.update(scene, enter(building, level), overview(), 6, true)
    assert.equal(mesh.visible, false)
  }
  people.dispose()
})

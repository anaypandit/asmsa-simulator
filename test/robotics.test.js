import test from 'node:test'
import assert from 'node:assert/strict'
import { DoubleSide, Mesh, MeshBasicMaterial, Raycaster, Vector3 } from 'three'
import { chairShell, gearBlank, railWeb } from '../src/interior/kit-shapes.js'
import { indoorViews, photoPlace } from '../src/interior/viewpoints.js'
import { sightLines } from '../src/interior/sight.js'
import { roomProjection } from '../tools/room-projection.js'
import { roboticsMarks } from '../tools/robotics-landmarks.js'

const view = indoorViews.find((p) => p.code === 'robotics')
test('The bench, window, controls and seats stay aligned with the school photograph', () => {
  const { n, w, median, maximum } = roomProjection(view.code, 917, roboticsMarks)
  assert.equal(n, 43)
  assert.equal(w, 917)
  assert.ok(median < 2.5, String(median))
  assert.ok(maximum < 9.5, String(maximum))
})

test('The workshop and programming desks share a sightline but the route uses the two doors', () => {
  const { model, nav, p } = photoPlace(view)
  const visible = sightLines(model)
  assert.equal(model.internalPanes.filter((q) => q.room === 'coding' && q.other === 'make').length, 1)
  assert.ok(visible(3.45, 14.32, Math.PI / 2, 0.15).rooms.has('coding'))
  assert.ok(visible(5.1, 14.32, -Math.PI / 2, 0.15).rooms.has('make'))
  assert.equal(nav.canWalk({ x: 3.45, z: 14.32 }, { x: 5.1, z: 14.32 }), false)
  const entry = nav.targets.get('make')
  const start = nav.targets.get('coding')
  const door = nav.doors.find((q) => q.d.to === 'make')
  assert.ok(door.d.ajar > 0.9)
  assert.equal(door.angle, Math.PI / 2)
  const route = nav.route(start, entry)
  assert.ok(route.length > 2)
  for (let i = 1; i < route.length; i++) assert.ok(nav.canWalk(route[i - 1], route[i]))
  for (const room of ['make', 'coding']) {
    assert.ok(model.panels.some((q) => q.room === room && q.key === 'robot-code'))
    assert.equal(model.seats.filter((q) => q.room === room).length, 12)
  }
  // A route to the end of the bench must be able to stay on the
  // counter side instead of walking around the other three edges.
  const end = { x: 3.45, z: 16.875 }
  const aisle = nav.route(entry, end)
  assert.ok(aisle.length > 1 && aisle.every((q) => q.x > 2.6))
  assert.ok(nav.canWalk({ x: 3.45, z: 12.3 }, end, 0.272))
  assert.ok(nav.canWalk({ x: 0.33, z: 12.11 }, { x: 0.33, z: 16.991 }))
  assert.ok(nav.route(end, p).length)
  assert.ok(nav.route(p, start).length)
})

test('The handhold, gear bore and punched metal slots remain open at both mesh resolutions', () => {
  const material = new MeshBasicMaterial({ side: DoubleSide })
  for (const compact of [false, true]) {
    for (const [build, air, solid] of [
      [chairShell, [0, 0.34], [0.3, 0.34]],
      [gearBlank, [0, 0], [0, 0.34]],
      [railWeb, [1 / 24, 0], [0, 0]],
    ]) {
      const geometry = build(compact)
      const position = geometry.attributes.position
      const a = new Vector3(),
        b = new Vector3(),
        c = new Vector3()
      assert.equal(geometry.index, null)
      for (let i = 0; i < position.count; i += 3) {
        a.fromBufferAttribute(position, i)
        b.fromBufferAttribute(position, i + 1)
        c.fromBufferAttribute(position, i + 2)
        assert.ok(b.sub(a).cross(c.sub(a)).length() > 1e-9, build.name + ' triangle ' + i / 3)
      }
      const mesh = new Mesh(geometry, material)
      const hit = ([x, y]) =>
        new Raycaster(new Vector3(x, y, 2), new Vector3(0, 0, -1)).intersectObject(mesh)
      assert.equal(hit(air).length, 0)
      assert.ok(hit(solid).length, build.name)
      geometry.dispose()
    }
  }
  material.dispose()
})

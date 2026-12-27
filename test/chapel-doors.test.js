import test from 'node:test'
import assert from 'node:assert/strict'
import { auditorium } from '../src/interior/court.js'
import { visit } from '../src/interior/visit.js'
import { entrances, threshold, crossingPoint, walkingDoor } from '../src/interior/portals.js'
import { blocked, home, move, surface } from '../src/campus.js'
import { world, chapelAxis } from '../src/layout.js'
import { navigatorTo } from '../src/route.js'
import { wingSteps } from '../src/lancet.js'

test('The two covered west approaches and the lawn door all work in both directions', () => {
  const doors = entrances.filter((e) => e.building === auditorium)
  assert.deepEqual(doors.map((e) => e.door.from).sort(), ['green-room', 'lobby', 'nave'])
  for (const e of doors) {
    const apron = threshold(e)
    assert.ok(apron && navigatorTo(apron)(home).length)
    const a = visit(auditorium, e.door.from, null, e)
    for (const speed of [2.57 / 60, 4.67 / 12]) {
      const p = { ...apron, yaw: e.yaw, jump: 0, vy: 0 }
      let entry
      for (let i = 0; !entry && i < 60; i++) {
        move(p, speed * Math.sin(p.yaw), speed * Math.cos(p.yaw))
        entry = walkingDoor(null, p, 1, 0)
      }
      assert.equal(entry?.entry, e)
      const spot = crossingPoint(e, entry.offset, a.nav)
      const q = { ...spot, yaw: e.inward + Math.PI, jump: 0, vy: 0 }
      assert.ok(a.nav.open(q.x, q.z))
      a.nav.move(q, speed * Math.sin(q.yaw), speed * Math.cos(q.yaw))
      assert.equal(walkingDoor(a, q, 1, 0)?.entry, e)
      const back = crossingPoint(e, entry.offset)
      assert.ok(!blocked(back.x, back.z))
    }
  }
})

test('The short green-room approach shares both tread heights and meets its walk', () => {
  for (const v of [9.963, 10.356, 10.868]) {
    for (const [l, r, , , height] of wingSteps) {
      const t = world(chapelAxis, (l + r) / 2, v)
      assert.equal(surface(...t), height)
      assert.ok(!blocked(...t))
    }
    const first = world(chapelAxis, -10.73, v),
      p = { x: first[0], z: first[1] }
    const [x, z] = world(chapelAxis, -7.024, v)
    move(p, x - p.x, z - p.z)
    assert.ok(Math.hypot(x - p.x, z - p.z) < 0.001)
  }
})

import test from 'node:test'
import assert from 'node:assert/strict'
import { buildingById } from '../src/interior/catalog.js'
import { buildLevel } from '../src/interior/level.js'
import { visit, stepInside, stopInside, walkToRoom } from '../src/interior/visit.js'

const building = buildingById('academic-building')
const height = (a) => a.floor.base + a.nav.upright(a.p.x, a.p.z)
const idle = () => false
const stick = { x: 0, y: 0 }
function tick(a, dt, fast, manual = false) {
  const before = height(a)
  stepInside(a, dt, manual ? (k) => k === 'KeyW' : idle, stick, fast, { reduced: true }, idle, (msg, ok) =>
    assert.ok(ok, msg),
  )
  const dy = height(a) - before
  assert.ok(a.nav.open(a.p.x, a.p.z))
  assert.ok(Math.abs(dy) < 0.1781, 'Step in ' + a.room.id + ' measured ' + dy)
  return Math.abs(dy) > 0.01 ? Math.sign(dy) : 0
}
function steps(a, s) {
  let n = 0
  for (const target of [s.foot, s.turn, s.far, ...(s.via || []), s.leave]) {
    const at = () => Math.hypot(target.x - a.p.x, target.z - a.p.z)
    for (let i = 0; at() > 0.04 && i < 280; i++) {
      a.p.yaw = Math.atan2(target.x - a.p.x, target.z - a.p.z)
      const dir = tick(a, 1 / 60, false, true)
      if (dir) {
        assert.equal(dir, s.sign)
        n++
      }
    }
    assert.ok(at() <= 0.04, 'Missed turn in ' + s.room)
  }
  return n
}

test('Count every Academic riser in both directions against the A200 section', () => {
  let total = 0
  for (const floor of building.floors) {
    const current = { ...buildLevel(floor), floor }
    for (const s of current.model.stairs) {
      const dest = building.rooms.get(s.to).floor
      const first = s.sign > 0 ? floor : dest
      const a = visit(building, s.room, current, null, { x: s.x, z: s.z, yaw: s.heading, pitch: 0 })
      const count = steps(a, s)
      assert.equal(count, first.label === 'B' ? 24 : first.label === '1' ? 26 : 23)
      assert.equal(a.floor, dest)
      assert.equal(a.nav.through, undefined)
      assert.ok(Math.abs(height(a) - dest.base) < 0.00001)
      total++
    }
  }
  assert.equal(total, 18)
})

test('Both Academic stairwells allow a reversal or new route between the two turns', () => {
  for (const floor of building.floors.slice(1, 3)) {
    const cache = { ...buildLevel(floor), floor }
    for (const s of cache.model.stairs.filter((s) => s.via)) {
      for (const onward of [false, true]) {
        for (const at of [0.08, 0.5, 0.91]) {
          const a = visit(building, s.room, cache, null, { x: s.x, z: s.z, yaw: s.heading, pitch: 0 })
          assert.ok(walkToRoom(a, s.to, s.to))
          const progress = () =>
            Math.hypot(a.p.x - s.far.x, a.p.z - s.far.z) /
            Math.hypot(s.far.x - s.via[0].x, s.far.z - s.via[0].z)
          for (let i = 0; i < 500 && (!a.nav.through || progress() < at || a.trail.length > 3); i++)
            tick(a, 1 / 42, false)
          assert.equal(a.nav.through?.flight, s)
          stopInside(a)
          const back = visit(building, floor.main, a)
          assert.equal(back.nav, cache.nav)
          const dest = onward ? building.rooms.get(s.to).floor : floor
          assert.ok(walkToRoom(a, dest.main, dest.main))
          for (let i = 0; i < 1400 && a.goal; i++) tick(a, 1 / 24, true)
          assert.equal(a.floor, dest)
          assert.equal(a.room.id, dest.main)
          assert.equal(a.nav.through, undefined)
          assert.ok(!a.goal)
        }
      }
    }
  }
})

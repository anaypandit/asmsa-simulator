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

test('Photo 8 looks up the north side of 2155 through the recessed door', () => {
  const a = visit(building, 'landing1')
  const door = a.nav.doors.find((d) => d.d.to === 'landing1')
  assert.ok(Math.abs(door.d.z - 0.408) < 0.001)
  assert.ok(Math.abs(door.d.w - 1.013) < 0.001)
  assert.equal(door.leaves[0], 1)
  assert.equal(door.angle, Math.PI / 2)
  const s = a.model.stairs.find((s) => s.room === 'landing1')
  assert.ok(s.start.z < s.base.z && s.start.x > s.turn.x)
  assert.ok(s.turn.z < s.far.z)
  assert.equal(s.travel, 11 * 0.254)
  for (let i = 0; i < 11; i++) {
    const x = s.start.x - i * 0.254,
      z = s.start.z
    for (const [delta, n] of [
      [0.002, i],
      [-0.002, i + 1],
    ]) {
      const elevation = a.nav.upright(x + delta, z)
      assert.ok(Math.abs(elevation - (4.572 * n) / 26) < 1e-7)
    }
  }
  assert.ok(Math.abs(a.nav.upright(s.turn.x, s.turn.z) - (4.572 * 12) / 26) < 1e-7)
})

test('The two Academic stairs keep all 22 horizontal fixtures at their section heights', () => {
  const counts = { 'academic-west': 0, 'academic-east': 0 }
  for (const f of building.floors) {
    const a = buildLevel(f).model
    const units = a.lights.filter((l) => l.sconce)
    const backplates = a.pieces.filter(
      (p) => !p.layer && p.mat === 'metal #e9e9e6' && Math.abs(p.w - 1.228725) < 1e-6,
    )
    assert.equal(units.length, backplates.length)
    for (const {
      x,
      y,
      z,
      sconce: { axis, stack },
    } of units) {
      counts[stack]++
      const back = backplates.filter(
        (p) => Math.abs(p.y - y) < 1e-5 && Math.abs(Math.hypot(p.x - x, p.z - z) - 0.369) < 0.002,
      )
      assert.equal(back.length, 1)
      assert.equal(back[0].h, 0.187325)
      assert.ok(axis === 2 || Math.abs(axis) === 1)
    }
  }
  assert.deepEqual(counts, { 'academic-west': 10, 'academic-east': 12 })
})

test('Climb S-1 above the fifth floor and return by hand or on a route', () => {
  const initial = visit(building, 'east-stair5')
  const flight = initial.model.stairs.find((s) => s.room === 'east-stair5')
  const top = flight.terminal
  assert.equal(top.run, 0.254 * 8)
  for (const dest of [null, 'landing5', 'east-stair4', 'landing1']) {
    const a = visit(building, 'east-stair5', initial)
    Object.assign(a.p, top.exit)
    function approach(q) {
      let n = 0
      const d = () => Math.hypot(q.x - a.p.x, q.z - a.p.z)
      for (let i = 0; i < 226 && d() > 0.046; i++) {
        a.p.yaw = Math.atan2(q.x - a.p.x, q.z - a.p.z)
        n += tick(a, 1 / 60, false, true)
      }
      assert.ok(d() < 0.047)
      return n
    }
    assert.equal(approach(top.turn), 9)
    assert.equal(approach({ x: 9.74, z: -4.99 }), 0)
    assert.equal(a.nav.through.flight, flight)
    assert.equal(a.floor, initial.floor)
    const rise = height(a) - a.floor.base
    assert.ok(Math.abs(rise - 1.6002) < 1e-6)
    assert.ok(Math.abs(a.nav.ceiling(a.p.x, a.p.z) - rise - 2.667) < 1e-6)
    if (!dest) {
      assert.equal(approach(top.turn), 0)
      assert.equal(approach(top.exit), -9)
      assert.ok(Math.abs(height(a) - a.floor.base) < 1e-6)
    } else {
      assert.ok(walkToRoom(a, dest, dest))
      for (let i = 0; i < 3000 && a.goal; i++) tick(a, 1 / 35, true)
      assert.ok(!a.goal)
      assert.equal(a.room.id, dest)
    }
    assert.equal(a.nav.through, undefined)
  }
})

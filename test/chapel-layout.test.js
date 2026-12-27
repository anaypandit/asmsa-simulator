import test from 'node:test'
import assert from 'node:assert/strict'
import { indoorViews, photoPlace } from '../src/interior/viewpoints.js'
import { buildLevel, wayfinding } from '../src/interior/level.js'
import { auditorium } from '../src/interior/court.js'
import { stepInside, visit, walkToRoom } from '../src/interior/visit.js'
import { chapelBays, chapelPiers, sideLancet } from '../src/lancet.js'
import { blocked } from '../src/campus.js'
import { world } from '../src/layout.js'
import { interiorLink, readLink } from '../src/links.js'

const [main, gallery] = auditorium.floors
const shot = indoorViews.find((s) => s.code === 'chapel')

test('Nine side windows and the rib stations align inside and outside Selig Auditorium', () => {
  const m = buildLevel(main).model
  for (const side of [-1, 1]) {
    const windows = m.windows.filter(
      (w) =>
        w.room === 'nave' && Math.sign(w.x) === side && Math.abs(w.a) > 1 && w.base === sideLancet.sill,
    )
    const bays = chapelBays(side)
    assert.equal(windows.length, side === 1 ? 5 : 4)
    const piers = chapelPiers.filter((p) => p.s === side)
    for (const q of piers) {
      if (!q.upper) {
        const [x, z] = world(auditorium.axis, q.outer + q.s * 0.064, q.v)
        assert.ok(blocked(x, z, 0.128), 'walkers avoid each side pier')
      }
    }
    for (const v of bays) {
      assert.ok(windows.some((w) => Math.abs(w.z - v) < 0.001))
      assert.ok(piers.every((p) => Math.abs(v - p.v) > sideLancet.radius + p.width / 2))
    }
  }
  const { room } = auditorium.rooms.get('balcony')
  assert.ok(room.d > 4.2 && room.d < 4.6)
})

test('The photograph, floor guide and guided walk share the same luncheon setup', () => {
  const lecture = visit(auditorium, 'nave')
  const ordinary = wayfinding(main)
  const a = photoPlace(shot, lecture)
  assert.equal(a.floor, gallery)
  assert.equal(a.model.beyond.find((l) => l.source === main.id).seats.length, 72)
  assert.equal(a.model.setup, 'luncheon')
  const plan = wayfinding(main, undefined, a.model.setup)
  assert.notEqual(plan, ordinary)
  let floors = 0
  for (const id of ['stage', 'green-room', 'dressing', 'nave', 'balcony', 'nave']) {
    const target = auditorium.rooms.get(id)
    assert.ok(walkToRoom(a, id, target.room.name))
    for (let i = 0; a.goal && i < 1800; i++) {
      const f = a.floor
      stepInside(
        a,
        1 / 30,
        () => 0,
        { x: 0, y: 0 },
        true,
        { flat: false, reduced: false },
        () => {},
        () => {},
      )
      floors += Number(f !== a.floor)
      assert.ok(a.nav.open(a.p.x, a.p.z))
    }
    assert.equal(a.room.id, id)
    assert.ok(!a.goal)
    assert.equal(a.model.setup, 'luncheon')
  }
  assert.equal(floors, 3)
  assert.equal(a.model.seats.length, 72)
  assert.equal(lecture.model.seats.length, 120)
  assert.equal(wayfinding(main, a.model), plan)
  assert.equal(wayfinding(main), ordinary)
  assert.ok(plan.furniture.length > ordinary.furniture.length)
  for (const x of [-4.67, -1.45, 1.79, 4.91]) {
    assert.ok(a.nav.canWalk({ x, z: -2.24 }, { x, z: 8.36 }))
  }
  // Sample open space along each chair back after the tablecloth and
  // chairs have been pulled in. No pockets may strand a walker.
  for (let x = -4.925; x <= 5.12; x += 0.078) {
    for (let z = -1.22; z <= 8.35; z += 0.079) {
      if (a.nav.open(x, z)) assert.ok(a.nav.nearest({ x, z }, 0.52, true) >= 0, [x, z].join(', '))
    }
  }
  const back = visit(auditorium, 'nave', a, null, null, null)
  assert.equal(back.model.seats.length, 120)
})

test('Only known auditorium rooms accept a luncheon link', () => {
  for (const { room } of auditorium.rooms.values()) {
    for (const setup of ['luncheon', undefined]) {
      const url = interiorLink(auditorium, room, setup)
      const dest = readLink(new URL(url).hash)
      assert.equal(dest.room, room.id)
      assert.equal(dest.setup, setup)
    }
  }
  for (const suffix of [
    'auditorium/nave/party',
    'auditorium/unknown/luncheon',
    'cic/coding/luncheon',
    'auditorium/nave/luncheon/more',
  ])
    assert.equal(readLink('#inside/' + suffix), null)
})

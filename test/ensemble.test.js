import test from 'node:test'
import assert from 'node:assert/strict'
import { indoorViews, photoPlace } from '../src/interior/viewpoints.js'
import { wayfinding } from '../src/interior/level.js'
import { stepInside, visit, walkToRoom } from '../src/interior/visit.js'
import { interiorLink, readLink } from '../src/links.js'
import { hallGalleryDoor, hallSideLights } from '../src/cic-glazing.js'

const shot = indoorViews.find((v) => v.code === 'ensemble')

test('The closed Oaklawn divider changes both the walk and the floor drawing, including across floors', () => {
  const a = photoPlace(shot)
  const { building, floor, room } = a
  const ordinary = visit(building, room.id)
  const regular = wayfinding(floor, ordinary.model)
  const band = wayfinding(floor, a.model)
  assert.notEqual(regular, band)
  assert.equal(band, wayfinding(floor, undefined, 'ensemble'))
  assert.equal(
    band.furniture.filter((p) => p.w === 0.513).length,
    regular.furniture.filter((p) => p.w === 0.513).length + 47,
  )
  for (const x of [0, 4, 8, 12, 14]) {
    assert.equal(ordinary.nav.open(x, 7.042), true)
    assert.equal(a.nav.open(x, 7.042), false)
  }
  const silent = () => {}
  for (const id of ['oaklawn', 'terrace', 'oaklawn-music', 'coding', 'oaklawn-music']) {
    const target = building.rooms.get(id)
    assert.ok(walkToRoom(a, id, target.room.name))
    for (let i = 0; a.goal && i < 2400; i++) {
      stepInside(a, 1 / 30, () => 0, { x: 0, y: 0 }, true, { flat: false, reduced: false }, silent, silent)
      assert.ok(a.nav.open(a.p.x, a.p.z))
    }
    assert.ok(!a.goal)
    assert.equal(a.room.id, id)
    assert.equal(a.model.setup, 'ensemble')
  }
  const restored = visit(building, room.id, a, null, null, null)
  assert.equal(wayfinding(floor, restored.model), regular)
  assert.equal(restored.nav.open(4, 7.042), true)
  assert.ok(!restored.model.conductor)
})

test('Rehearsal links stay inside the CIC and preserve the layout on both floors', () => {
  const { building } = photoPlace(shot)
  for (const { room } of building.rooms.values()) {
    const { hash } = new URL(interiorLink(building, room, 'ensemble'))
    const link = readLink(hash)
    assert.equal(link.setup, 'ensemble')
    assert.equal(link.room, room.id)
    assert.equal(link.building, building)
  }
  for (const bad of [
    'auditorium/nave/ensemble',
    'cic/absent/ensemble',
    'cic/oaklawn/ensemble/extra',
    'cic/oaklawn/unlisted',
  ])
    assert.equal(readLink('#inside/' + bad), null)
})

// Project both oriented footprints onto each of their four local axes.
function clear(a, b) {
  const reach = (o, angle) =>
    (Math.abs(Math.cos(o.a - angle)) * o.w) / 2 + (Math.abs(Math.sin(o.a - angle)) * o.d) / 2
  return [a.a, b.a, a.a + Math.PI / 2, b.a + Math.PI / 2].some(
    (angle) =>
      Math.abs((a.x - b.x) * Math.cos(angle) - (a.z - b.z) * Math.sin(angle)) >=
      reach(a, angle) + reach(b, angle) - 0.001,
  )
}

test('Oaklawn rehearsal seating, platform, cases and tall stands fit between the doors', () => {
  const { model, nav, room } = photoPlace(shot)
  const furniture = model.obstacles.filter((q) => q.kind === 'furniture' && q.room === room.id)
  assert.equal(model.seats.filter((s) => s.room === room.id).length, 46)
  assert.equal(furniture.filter((q) => q.w === 0.513).length, 47)
  for (const [i, a] of furniture.entries())
    for (const b of furniture.slice(i + 1)) assert.ok(clear(a, b), JSON.stringify([a, b]))
  const { x, y, z } = model.conductor
  assert.equal(nav.upright(x, z), y)
  assert.ok(!nav.open(x, z))
  const panes = model.internalPanes.filter((q) => q.room === room.id && q.other === 'terrace')
  assert.equal(panes.length, 2)
  for (const s of hallSideLights) {
    const p = panes.find((p) => p.z === s.z)
    assert.ok(Math.abs(p.w - s.w) < 0.0001)
    assert.ok(!nav.open(p.x, p.z))
  }
  const d = nav.doors.find((q) => q.d.to === 'terrace' && q.d.from === room.id).d
  assert.deepEqual({ z: d.z, w: d.w, head: d.h }, hallGalleryDoor)
  assert.ok(nav.open(d.x, d.z))
})

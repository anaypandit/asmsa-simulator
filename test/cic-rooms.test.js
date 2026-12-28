import test from 'node:test'
import assert from 'node:assert/strict'
import { buildingById } from '../src/interior/catalog.js'
import { buildLevel } from '../src/interior/level.js'
import { rectangle } from '../src/interior/model.js'
import { findRooms } from '../src/interior/search.js'
import {
  studioClerestories,
  studioSlots,
  avenueLights,
  galleryBays,
  galleryReturn,
  hallFront,
} from '../src/cic-glazing.js'
import {
  highWalk,
  lowWalk,
  cicDoorLine,
  rearFace,
  turnEntry,
  turnEdge,
  crossEnd,
  deckFront,
} from '../src/cic-lobby.js'
import { checkOutlines } from '../tools/check-outlines.js'

const cic = buildingById('cic')
const [lower, upper] = cic.floors
const room = (id) => cic.rooms.get(id).room

test('The CIC floor plates close around a common elevator shaft and the curved Morris return', () => {
  const shaft = rectangle(-7.627, -2.281, -4.97, 0.073)
  checkOutlines(lower, [
    rectangle(-19.36, 7.376, -15.91, 17.58),
    rectangle(-15.91, cicDoorLine, -5.342, 17.58),
    rectangle(-5.342, cicDoorLine, 17.17, rearFace),
    rectangle(17.17, cicDoorLine, 20.47, rearFace),
  ])
  checkOutlines(upper, [
    rectangle(turnEntry, turnEdge, crossEnd, cicDoorLine),
    rectangle(crossEnd, deckFront, -4.62, cicDoorLine),
    rectangle(-15.91, cicDoorLine, -4.62, 17.58),
    rectangle(-4.62, -15.15, 17.17, 17.92),
    rectangle(17.17, -9.014, 20.47, 20.14),
  ])
  for (const f of [lower, upper]) assert.deepEqual(f.rooms.find((r) => r.elevator).points, shaft)
  for (const [first, second] of [
    ['plaza', 'west-lobby'],
    ['technology-lift', 'gallery-lift'],
    ['lower-wash-1', 'upper-wash-1'],
    ['lower-wash-2', 'upper-wash-2'],
  ])
    assert.deepEqual(room(first).points, room(second).points)
})

test('CIC searches distinguish course rooms from hall sections and older numbers', () => {
  for (const [id, code] of Object.entries({
    'cic-flex': '110',
    projects: '111',
    computing: '112',
    coding: '113',
    digital: '132',
    rehearsal: '209',
  })) {
    assert.equal(room(id).classSource, 'Fall 2026')
    assert.equal(room(id).classCode, code)
    for (const prefix of ['', 'CIC', 'cic ', 'Room '])
      assert.equal(findRooms(prefix + code)[0]?.r.id, id, prefix + code)
  }
  for (const q of ['Robotics', 'Programming', 'CIC 113']) assert.equal(findRooms(q)[0].r.id, 'coding', q)
  assert.equal(findRooms('MakerSpace')[0].r.id, 'make')
  assert.equal(findRooms('computer science I')[0].r.id, 'coding')
  assert.equal(findRooms('computer science II')[0].r.id, 'computing')
  for (const q of ['Hugo', 'Rainey', 'Measel', 'CIC 210C', 'CIC201C', '201C']) {
    const hit = findRooms(q)[0]
    assert.equal(hit?.r.id, 'oaklawn', q)
    assert.equal(hit.section, q.endsWith('C') ? 'Measel' : q)
    assert.equal(hit.r.classCode, undefined)
  }
})

test('CIC door centers, both sides of the open hall and the instrument room are walkable', () => {
  for (const floor of cic.floors) {
    const { model, nav } = buildLevel(floor)
    const origin = nav.targets.get(floor.main)
    assert.equal(nav.targets.size, floor.rooms.length)
    for (const [id, t] of nav.targets) assert.ok(nav.route(origin, t).length, id)
    for (const door of model.openings) {
      if (door.external) continue
      const at = (d) => ({ x: door.x + Math.sin(door.a) * d, z: door.z + Math.cos(door.a) * d })
      for (const s of [-1, 1])
        assert.ok(nav.canWalk(at(-0.617 * s), at(0.617 * s)), door.from + ' / ' + door.to)
    }
    if (floor === upper) {
      const spans = model.openings.filter((o) => o.style === 'open' && o.from === 'oaklawn')
      assert.deepEqual(spans.map((o) => o.to).sort(), ['oaklawn-music', 'oaklawn-plaza'])
      assert.ok(spans.every((o) => o.w > 19))
    }
  }
})

test('CIC classroom glazing, gallery rails and Oaklawn window match the exterior bays', () => {
  const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-6, `${a} vs ${b}`)
  const buildingWindows = (f) => buildLevel(f).model.windows
  const lights = buildingWindows(lower)
    .filter((w) => w.x > 20.4)
    .sort((a, b) => a.z - b.z)
  assert.equal(lights.length, 11)
  assert.equal(avenueLights.filter(({ slot }) => slot).length, 4)
  for (const [i, w] of lights.entries()) {
    const { a, b, sill, head } = avenueLights[i]
    close(w.z - w.w / 2, a)
    close(w.z + w.w / 2, b)
    close(w.base + lowWalk, sill)
    close(w.head + lowWalk, head)
  }
  const windows = buildingWindows(upper)
  const music = windows.filter((q) => q.room === 'rehearsal')
  assert.equal(music.length, 5)
  for (const slot of [...studioSlots, ...studioClerestories]) {
    const pane = music.find((w) =>
      slot.x == null ? Math.abs(w.z - slot.z) < 0.001 : Math.abs(w.x - slot.x) < 0.001,
    )
    close(pane.head, slot.head - highWalk)
    close(pane.base, slot.sill - highWalk)
    close(pane.w, slot.w)
    if (slot.x != null) {
      assert.ok(slot.sill < slot.shadeHeight && slot.shadeHeight < slot.head)
      assert.ok(slot.shadeStart + 0.06 < slot.x - slot.w / 2 && slot.shadeEnd - 0.06 > slot.x + slot.w / 2)
    }
  }
  const balcony = windows.filter((w) => w.room === 'terrace').sort((a, b) => a.z - b.z)
  assert.equal(balcony.length, 6)
  const [end, ...bays] = balcony
  close(end.z, galleryReturn.z)
  close(end.x - end.w / 2, galleryReturn.a)
  close(end.x + end.w / 2, galleryReturn.b)
  for (const [i, { z, w }] of bays.entries()) {
    const [a, b] = galleryBays[i]
    close(z - w / 2, a)
    close(z + w / 2, b)
  }
  const front = windows.find((w) => w.room === 'oaklawn-plaza')
  close(front.x - front.w / 2, hallFront.left)
  close(front.x + front.w / 2, hallFront.right)
})

test('The aisle crosses the ensemble, with walking space behind the last row by the window wall', () => {
  const { model, nav } = buildLevel(upper)
  const start = nav.targets.get('rehearsal')
  const chairs = model.seats.filter((s) => s.room === 'rehearsal' && s.style === 'dark')
  const platform = model.rises.find((r) => r.x < 0 && r.z > 10 && r.height)
  assert.ok(platform)
  assert.equal(chairs.length, 39)
  const trays = model.obstacles.filter((p) => p.room === 'rehearsal' && p.w === 0.513)
  assert.equal(trays.length, chairs.length + 1)
  for (const seat of chairs) {
    // A player's own desk should be just ahead of the seat and face it.
    const x = seat.x + 0.491 * Math.sin(seat.a),
      z = seat.z + 0.491 * Math.cos(seat.a)
    assert.ok(trays.some((t) => Math.hypot(x - t.x, z - t.z) < 0.053 && Math.cos(t.a - seat.a) < -0.98))
    assert.ok(Math.cos(seat.a) * (platform.z - seat.z) + Math.sin(seat.a) * (platform.x - seat.x) > 2)
  }
  for (const [x, z] of [
    [-13.8, 14.85],
    [-15, 16.64],
    [-15.305, 11.5],
    [-15.016, 7.51],
  ]) {
    assert.ok(nav.open(x, z, 0.312))
    const path = nav.route(start, { x, z })
    assert.ok(path.length)
    assert.ok(Math.hypot(path.at(-1).x - x, path.at(-1).z - z) < 0.145)
    for (let i = 1; i < path.length; i++) assert.ok(nav.canWalk(path[i - 1], path[i]))
  }
})

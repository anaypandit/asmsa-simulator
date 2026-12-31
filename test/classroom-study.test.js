import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Vector3, Vector4 } from 'three'
import { japaneseMarks, motionMarks } from '../tools/classroom-landmarks.js'
import { roomProjection } from '../tools/room-projection.js'
import { indoorViews, photoPlace } from '../src/interior/viewpoints.js'
import { benchWindows } from '../src/interior/bench-daylight.js'
import { seatedActor } from '../src/interior/visitors-pose.js'
import { line } from '../src/interior/bench-hands.js'
import { relaxWrist } from '../src/interior/desk-hands.js'
import { tailor } from '../src/character-mesh.js'
import { findRooms, shopCourse } from '../src/interior/search.js'

const place = (code) => photoPlace(indoorViews.find((s) => s.code === code))

test('Public classroom assignments remain searchable without assigning the shop course a door', () => {
  for (const [term, code] of [
    ['Animation Production', '132'],
    ['Graphic Design', '132'],
    ['日本語', '2307'],
    ['Japanese II', '2307'],
    ['steel ball', '2403'],
    ['Physics lab', '2405'],
  ])
    assert.equal(findRooms(term)[0]?.r.classCode, code, term)
  assert.ok(shopCourse('MODERN  Design'))
  assert.ok(shopCourse('Maintenance Shop / Modern Design'))
  assert.ok(!shopCourse('Graphic Design'))
  assert.deepEqual(findRooms('modern design'), [])
})
test('The 2307 board and 2403 worktop remain aligned with the close views', () => {
  for (const [code, width, marks, count, limit] of [
    ['japanese', 1024, japaneseMarks, 11, 3.2],
    ['motion', 683, motionMarks, 15, 6],
  ]) {
    const { n, w, median, maximum } = roomProjection(code, width, marks)
    assert.equal(n, count)
    assert.equal(w, width)
    assert.ok(median < 2 && maximum < limit, code + ' ' + median + ' ' + maximum)
  }
})
test('Wall reflections use the five window slots and each actual blind height', () => {
  const { model, room } = place('motion')
  const { benchPanes: panes, benchExtents: frames, benchWall: wall } = benchWindows(model, { Vector4 })
  assert.deepEqual(wall.value.toArray(), [room.x0, room.z0, room.x1, room.z1])
  assert.equal(panes.value.length, 5)
  const slats = model.pieces.filter((p) => p.room === room.id && p.mat === 'metal #68767e')
  for (const [i, pane] of panes.value.entries()) {
    const [x, z, r, edge] = pane.toArray()
    const [nx, nz, bottom, top] = frames.value[i].toArray()
    const end = slats.find((b) => Math.hypot(x + 0.134 * nx - b.x, z + 0.134 * nz - b.z) < 1e-6)
    assert.equal(end.y, edge)
    assert.ok(top > edge && edge > bottom)
    assert.ok(Math.abs(end.w - 2 * r - 0.03) < 1e-6)
  }
  assert.deepEqual(benchWindows(place('japanese').model, { Vector4 }), {})
})
test('Each table stands level and the preparation counter leaves the entry and the camera accessible', () => {
  const a = place('motion')
  const { model, room, nav, p } = a
  const items = model.pieces.filter((t) => t.room === room.id)
  const tops = items.filter((t) => t.mat === 'resin #282830')
  assert.equal(tops.length, 8)
  const legs = items.filter((t) => t.mat === 'oak #d9ab68')
  for (const t of tops) {
    assert.ok(Math.abs(t.y + t.h / 2 - 0.755) < 0.00001)
    assert.equal(t.pitch, 0)
    assert.equal(t.roll, 0)
    const feet = legs.filter((l) => {
      const dx = l.x - t.x,
        dz = l.z - t.z
      const u = dx * Math.cos(t.a) - dz * Math.sin(t.a)
      const v = dx * Math.sin(t.a) + dz * Math.cos(t.a)
      return Math.abs(u) < t.w / 2 && Math.abs(v) < t.d / 2
    })
    assert.equal(feet.length, 4)
    for (const l of feet) assert.ok(l.y + l.h / 2 >= t.y - t.h / 2)
    assert.ok(!nav.open(t.x, t.z))
  }
  assert.ok(nav.open(p.x, p.z))
  assert.ok(nav.route(p, nav.targets.get(room.id)).length)
  assert.equal(a.model.instrument.room, 'a4-physics-6')
})
test('The cord stays at the pinch point while the opposite fingertips clear the top of the gauge', () => {
  const lab = place('motion')
  const seat = lab.model.seats.find((s) => s.room === lab.room.id && s.style === 'bench')
  const fixture = lab.model.pieces.find(
    (p) => p.room === seat.room && p.mat === 'metal #363440' && p.h === 0.0031,
  )
  for (const reduced of [false, true]) {
    const actor = seatedActor(tailor(true), 0, 1, reduced)
    const { origin, sides } = actor.rig
    for (let k = 0; k < 151; k++) {
      actor.pose({ seat, activity: 'explain', floor: 0 }, k * 0.097)
      relaxWrist(actor.rig)
      origin.updateMatrixWorld(true)
      const [left, right] = sides
      const pinch = left.wrist.localToWorld(new Vector3(0.041, -0.11, 0.027))
      const anchor = origin.localToWorld(new Vector3(...line[0]))
      assert.ok(pinch.distanceTo(anchor) < 0.001)
      for (const { s, elbow, wrist } of sides) {
        const w = wrist.getWorldPosition(new Vector3())
        const e = elbow.getWorldPosition(new Vector3())
        const g = wrist.localToWorld(new Vector3(0.003 * s, -0.087, 0))
        assert.ok(g.sub(w).angleTo(w.sub(e)) < 0.239)
      }
      const pad = right.wrist.localToWorld(new Vector3(-0.012, 0.707 - 0.864, 0.0127))
      const contact = pad.y - fixture.y - fixture.h / 2
      assert.ok(contact > 0 && contact < 0.006)
      assert.ok(Math.abs(pad.x - fixture.x) < fixture.w / 2 && Math.abs(pad.z - fixture.z) < fixture.d / 2)
    }
  }
})

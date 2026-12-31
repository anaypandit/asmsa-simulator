import assert from 'node:assert/strict'
import { test } from 'node:test'
import { indoorViews, photoPlace } from '../src/interior/viewpoints.js'
import { digitalMarks } from '../tools/digital-landmarks.js'
import { roomProjection } from '../tools/room-projection.js'
import { checkFixtures } from '../tools/fixture-check.js'

const study = indoorViews.find((s) => s.code === 'digital')
assert.equal(study.url, 'https://www.flickr.com/photos/armathsciarts/53369542823/')
const { room, model, nav } = photoPlace(study)
const mine = (p) => p.room === room.id
const eps = 1e-6
const seats = model.seats.filter(mine)
const panels = model.panels.filter(mine)
const parts = model.pieces.filter(mine)
const near = (x, z) => {
  const entry = nav.targets.get(room.id)
  return nav.open(x, z) && nav.route(entry, { x, z }).length > 0 && nav.route({ x, z }, entry).length > 0
}

test('CIC 132 retains the desk joins, display rims and keys in the 35 mm class view', () => {
  assert.equal(room.classCode, '132')
  assert.equal(room.classSource, 'Fall 2026')
  assert.equal(room.id, 'digital')
  const fit = roomProjection(study.code, 1023, digitalMarks)
  assert.equal(fit.w, 1023)
  assert.equal(fit.n, 27)
  assert.ok(fit.median < 2.6 && fit.maximum < 6.2, JSON.stringify(fit))
  assert.ok(near(study.pose[0], study.pose[2]))
})

test('The front pair and return tables stand level on the floor with each keyboard at a seat', () => {
  const tops = parts.filter((p) => p.h === 0.03 && p.w > 1.1 && p.d > 0.42)
  assert.equal(tops.length, 15)
  const feet = parts.filter((p) => p.kind === 'cylinder' && p.h === 0.044 && p.w === 0.048)
  assert.equal(feet.length, 4 * tops.length)
  for (const top of tops) {
    assert.equal(top.pitch, 0)
    assert.equal(top.roll, 0)
    assert.ok(Math.abs(top.y + 0.5 * top.h - 0.75) < eps)
    const under = feet.filter((p) => {
      const c = Math.cos(top.a),
        s = Math.sin(top.a)
      const x = p.x - top.x,
        z = p.z - top.z
      return (
        Math.abs(c * x - s * z) < top.w / 2 &&
        Math.abs(s * x + c * z) < top.d / 2 &&
        Math.abs(p.y - p.h / 2) < eps
      )
    })
    assert.equal(under.length, 4)
  }
  const monitors = panels.filter((p) => p.key.startsWith('cic-art-edit-') && p.w < 0.6)
  const keys = panels.filter((p) => p.key === 'cic-compact-keys')
  assert.equal(monitors.length, 13)
  assert.equal(keys.length, 13)
  assert.equal(seats.length, 13)
  const selected = new Set()
  for (const s of seats) {
    assert.equal(s.style, 'office')
    assert.equal(s.lesson, 'screen')
    const matches = keys.filter((k) => {
      const dx = k.x - s.x,
        dz = k.z - s.z
      const forward = dx * Math.sin(s.a) + dz * Math.cos(s.a)
      const side = dx * Math.cos(s.a) - dz * Math.sin(s.a)
      return Math.abs(side) < 0.098 && forward > 0.32 && forward < 0.6
    })
    assert.equal(matches.length, 1)
    const [key] = matches
    assert.ok(Math.abs(key.y - 0.7607) < eps)
    assert.ok(
      monitors.some(
        (p) => p.lit && Math.cos(p.a - key.a) > 0.92 && Math.hypot(p.x - key.x, p.z - key.z) < 0.43,
      ),
    )
    selected.add(key)
  }
  assert.equal(selected.size, seats.length)
})

test('Movement reaches all five doors and both banks of rolling chairs', () => {
  const doors = model.openings.filter((p) => p.from === room.id || p.to === room.id)
  assert.equal(doors.length, 5)
  for (const d of doors) assert.ok(near(d.x, d.z), d.to)
  for (const s of seats)
    assert.ok(
      Array.from({ length: 24 }, (_, i) => (Math.PI * i) / 12 - s.a).some((theta) =>
        near(s.x + 0.557 * Math.cos(theta), s.z + 0.557 * Math.sin(theta)),
      ),
      JSON.stringify(s),
    )
  assert.ok(near(-1.015, -0.385))
  assert.ok(near(4.913, 3.604))
  assert.ok(near(2.88, -0.81))
})

test('Small props, poster rails and hems have finite, supported geometry', () => {
  for (const p of parts)
    assert.ok([p.x, p.y, p.z, p.a, p.pitch, p.roll, p.w, p.h, p.d].every(Number.isFinite), p.mat)
  for (const p of model.polygons.filter(mine)) assert.ok(p.vertices.flat().every(Number.isFinite), p.mat)
  const { detached, blocked, buried } = checkFixtures(model)
  for (const group of [detached, blocked, buried]) assert.deepEqual(group, [])
})

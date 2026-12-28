import assert from 'node:assert/strict'
import test from 'node:test'
import { PerspectiveCamera, Scene, Vector3 } from 'three'
import { visitors } from '../src/interior/visitors.js'
import { indoorViews, photoPlace } from '../src/interior/viewpoints.js'
import { setViewpoint } from '../src/viewpoints.js'
import { roomLayout } from '../src/interior/setups.js'
import { visit } from '../src/interior/visit.js'
import { interiorLink, readLink } from '../src/links.js'
import { roomProjection } from '../tools/room-projection.js'
import { germainMarks, secondClass } from '../tools/germain-landmarks.js'
import { writingLeaf, foldedBird } from '../src/interior/paper-shapes.js'

const shot = indoorViews.find((s) => s.code === 'folds')
const place = photoPlace(shot)
const { room, model, nav, building } = place
const students = model.seats.filter((s) => s.room === room.id && s.worksheet)
const pieces = model.pieces.filter((p) => p.room === room.id)
const birds = (m) => m.pieces.filter((p) => p.kind === 'foldedBird')

test('Both 2021 views use the same window frames, wall prints and curved desk edges', () => {
  for (const second of [false, true]) {
    const { n, median, maximum } = roomProjection(
      'folds',
      1080,
      germainMarks(second),
      second ? secondClass : null,
    )
    assert.equal(n, second ? 29 : 31)
    assert.ok(median < 1.9)
    assert.ok(maximum < 8)
  }
  const ordinary = visit(building, room.id)
  assert.equal(ordinary.room.classCode, '2506')
  assert.equal(birds(ordinary.model).length, 0)
  const strips = model.windows.filter((p) => p.room === room.id)
  assert.equal(strips.length, 2)
  assert.deepEqual(ordinary.model.windows, model.windows)
  assert.equal(pieces.filter((p) => p.kind === 'fieldDesk' && p.h === 0.004).length, 21)
})

test('The floor guide dates only the paper display and a return link preserves it', () => {
  const link = readLink(new URL(interiorLink(building, room, 'paper')).hash)
  const fromLink = visit(link.building, link.room, null, null, null, link.setup)
  assert.equal(roomLayout(building.id, fromLink.model.setup, room.id).label, 'September 2021')
  assert.equal(roomLayout(building.id, 'paper', 'a5-math-1'), undefined)
  assert.equal(birds(fromLink.model).length, 252)
  const hall = visit(building, 'east5', fromLink)
  assert.equal(hall.model, fromLink.model)
  const now = photoPlace(
    indoorViews.find((s) => s.code === 'trig'),
    hall,
  )
  assert.equal(birds(now.model).length, 0)
  assert.equal(birds(photoPlace(shot, now).model).length, 252)
  assert.equal(readLink('#inside/cic/coding/paper'), null)
  assert.equal(readLink('#inside/academic-building/a5-math-7/ensemble'), null)
})

test('The fold geometry is double sided and each suspension ends at its rail', () => {
  for (const geometry of [writingLeaf(true), writingLeaf(false), foldedBird()]) {
    geometry.computeBoundingBox()
    const v = geometry.boundingBox.getSize(new Vector3())
    assert.ok(v.x > 0.965 && v.y > 0.965 && v.z > 0.965)
    assert.ok(v.x < 1.001 && v.y < 1.001 && v.z < 1.001)
    assert.ok(geometry.attributes.normal.array.every(Number.isFinite))
    geometry.dispose()
  }
  const lines = pieces.filter((p) => p.kind === 'cylinder' && p.w === 0.0013)
  const rails = pieces.filter((p) => p.h === 0.012 && p.w > 7)
  assert.equal(lines.length, 252)
  assert.equal(rails.length, 7)
  for (const p of birds(model)) {
    const wire = lines.find((l) => l.x === p.x && l.z === p.z)
    const rail = rails.find((r) => r.z === p.z)
    assert.ok(Math.abs(wire.y - wire.h / 2 - p.y) < 0.001)
    assert.ok(Math.abs(wire.y + wire.h / 2 - rail.y) < 0.001)
    assert.ok(Math.abs(p.x - rail.x) < rail.w / 2)
    assert.ok(p.y - p.h / 2 > 1.77)
  }
})

test('Each chair has a two-way route to the entrance and both camera positions are walkable', () => {
  const entry = nav.targets.get(room.id)
  assert.ok(nav.open(entry.x, entry.z))
  assert.equal(students.length, 20)
  const near = (p) => {
    for (let i = -5; i <= 5; i++)
      for (let j = -5; j <= 5; j++) {
        if (Math.hypot(i, j) * 0.11 > 0.65) continue
        const point = { x: p.x + 0.11 * i, z: p.z + 0.11 * j }
        if (nav.open(point.x, point.z) && nav.route(point, entry).length && nav.route(entry, point).length)
          return true
      }
    return false
  }
  for (const seat of students) assert.ok(near(seat), JSON.stringify(seat))
  for (const {
    pose: [x, , z],
  } of [shot, secondClass]) {
    assert.ok(nav.open(x, z))
    assert.ok(nav.route({ x, z }, entry).length > 0)
  }
  assert.equal(nav.ceiling(3.94, 4.97), 2.743)
})

test('A fictional visitor carries the book and classmates rest both hands at the pads', () => {
  const seat = model.seats.find((s) => s.style === 'portrait')
  const position = new Vector3()
  for (const compact of [false, true]) {
    const scene = new Scene(),
      people = visitors(compact),
      eye = new PerspectiveCamera(60, 1, 0.038, 184)
    setViewpoint(eye, shot)
    eye.updateMatrixWorld()
    for (const t of [0, 0.78, 1.4, 3, 5, 7.451, 11.13]) {
      people.update(scene, place, eye, t, true)
      scene.updateMatrixWorld(true)
      const mesh = scene.getObjectByName('Additional visitors')
      const g = mesh.geometry,
        bones = mesh.skeleton.bones
      const roots = bones.map((b) => {
        while (b.parent !== mesh) b = b.parent
        return [seat, ...students].find((s) => s.x === b.position.x && s.z === b.position.z)
      })
      const resting = new Map()
      let hands = 0,
        book = 0
      for (const i of new Set(g.index.array.subarray(0, g.drawRange.count))) {
        const j = g.attributes.skinIndex.getX(i),
          part = bones[j].name,
          s = roots[j]
        if (!['Knuckles', 'Heel', 'Origin'].includes(part)) continue
        mesh.getVertexPosition(i, position)
        const y = position.y
        if (part === 'Heel') assert.ok(y > -0.0001)
        if (s === seat) {
          const z = Math.sin(s.a) * (position.x - s.x) + Math.cos(s.a) * (position.z - s.z)
          if (part === 'Origin' && z > 0.2) book++
          if (part === 'Knuckles') {
            hands++
            assert.ok(z > 0.211 && z < 0.268)
          }
        } else if (part === 'Knuckles') {
          const side = Math.cos(s.a) * (position.x - s.x) - Math.sin(s.a) * (position.z - s.z) > 0 ? 1 : 0
          if (!resting.has(s)) resting.set(s, [1, 1])
          const contact = resting.get(s)
          contact[side] = Math.min(contact[side], y)
        }
      }
      assert.ok(book > 30 && hands > 50)
      assert.equal(resting.size, compact ? 5 : 8)
      for (const [left, right] of resting.values()) {
        assert.ok(left >= 0.751 && left < 0.753)
        assert.ok(right >= 0.761 && right < 0.763)
      }
    }
    people.dispose()
  }
})

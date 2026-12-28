import assert from 'node:assert/strict'
import test from 'node:test'
import { PerspectiveCamera, Scene, Vector3 } from 'three'
import { visitors } from '../src/interior/visitors.js'
import { indoorViews, photoPlace } from '../src/interior/viewpoints.js'
import { setViewpoint } from '../src/viewpoints.js'
import { checkFixtures } from '../tools/fixture-check.js'
import { roomProjection } from '../tools/room-projection.js'
import { hilbertMarks } from '../tools/hilbert-landmarks.js'

const shot = indoorViews.find((s) => s.code === 'trig')
const place = photoPlace(shot)
const { room, model, nav } = place
const seats = model.seats.filter((s) => s.room === room.id)
const pieces = model.pieces.filter((p) => p.room === room.id)

test('The Hilbert teaching wall, desk corners and tile inlays match the dated classroom view', () => {
  const { n, median, maximum } = roomProjection('trig', 1080, hilbertMarks)
  assert.equal(n, 37)
  assert.ok(median < 1.3)
  assert.ok(maximum < 7.6)
  assert.equal(room.classCode, '2521')
  assert.equal(room.classSource, 'Fall 2026')
  const clock = model.panels.find((p) => p.key === 'math-clock')
  const seen = []
  for (const time of [shot.captured, '2026-12-24T01:37:00Z']) {
    clock.paint({ fillText: (t) => seen.push(t), fillRect: () => {} }, 256, 150, new Date(time))
  }
  assert.deepEqual(seen, ['9:10', 'AM', '7:37', 'PM'])
})

test('Multi-table groups leave a path from the hall to each chair, screen, window and rear bookcase', () => {
  const start = nav.targets.get('landing-bay5')
  const open = (x, z) => nav.open(x, z) && nav.route(start, { x, z }).length > 0
  assert.deepEqual(checkFixtures(model).detached, [])
  assert.equal(seats.length, 19)
  assert.ok(open(place.p.x, place.p.z))
  for (const [x, z] of [
    [-5.144, -1.97],
    [-11.819, -4.021],
    [-8.86, -6.757],
  ])
    assert.ok(open(x, z))
  assert.equal(nav.ceiling(place.p.x, place.p.z), 2.438)
  assert.equal(nav.ceiling(-8.86, -6.95), room.height)
  assert.ok(!nav.open(-3.48, -4.35))
  const desks = pieces.filter((p) => p.mat === 'resin #b5b2af')
  assert.equal(desks.length, 10)
  for (const s of seats) {
    if (!s.y) continue
    assert.ok(Math.abs(s.y - 0.441) < 0.00001)
    const c = Math.cos(s.a),
      v = Math.sin(s.a)
    const reach = (u, w) => open(s.x + c * u + v * w, s.z + c * w - v * u)
    assert.ok(
      [-0.619, 0, 0.619].some((d) => reach(d, -0.619) || reach(d, 0)),
      s.x + ',' + s.z,
    )
  }
})

test('The math group keeps shoes clear of legs, fingers above tables and the teacher on the mat', () => {
  const eye = new PerspectiveCamera(60, 1, 0.038, 184)
  setViewpoint(eye, shot)
  eye.updateProjectionMatrix()
  eye.updateMatrixWorld()
  const leg = pieces.filter((p) => p.w === 0.037 && p.d === 0.037 && p.h > 0.69)
  assert.equal(leg.length, 40)
  for (const compact of [true, false]) {
    const crowd = visitors(compact)
    const scene = new Scene()
    const v = new Vector3()
    let low = Infinity,
      high = 0
    for (let i = 0; i < 13; i++) {
      crowd.update(scene, place, eye, i * 0.703, true)
      scene.updateMatrixWorld(true)
      const mesh = scene.children[0],
        g = mesh.geometry
      const roots = mesh.skeleton.bones.map((b) => {
        while (b.parent !== mesh) b = b.parent
        return seats.find((s) => s.x === b.position.x && s.z === b.position.z)
      })
      const students = new Set()
      for (const index of new Set(g.index.array.subarray(0, g.drawRange.count))) {
        const j = g.attributes.skinIndex.getX(index),
          seat = roots[j]
        const bone = mesh.skeleton.bones[j].name
        if (!['Knuckles', 'Knee', 'Heel', 'Thigh'].includes(bone)) continue
        mesh.getVertexPosition(index, v)
        if (!seat.y) {
          if (bone === 'Heel') assert.ok(v.y >= 0.0109)
          if (bone === 'Knuckles') {
            assert.ok(v.x < -4.142)
            low = Math.min(low, v.y)
            high = Math.max(high, v.y)
          }
        } else {
          students.add(seat)
          if (bone === 'Knuckles') {
            assert.ok(v.y > 0.758)
            assert.ok(v.y < 0.88)
          } else if (i === 0) {
            for (const p of leg) assert.ok((v.x - p.x) ** 2 + (v.z - p.z) ** 2 > 0.027 ** 2)
          }
        }
      }
      assert.equal(students.size, compact ? 5 : 8)
    }
    assert.ok(low < 1.06 && high > 1.39)
    crowd.dispose()
  }
})

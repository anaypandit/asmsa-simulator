import test from 'node:test'
import assert from 'node:assert/strict'
import { Vector3, Bone, Quaternion } from 'three'
import { photoPlace, indoorViews, frameForRoom } from '../src/interior/viewpoints.js'
import { findRooms } from '../src/interior/search.js'
import { cushionShape, paddedSurface } from '../src/interior/cushions.js'
import { relaxWrist } from '../src/interior/desk-hands.js'
import { commonsMarks } from '../tools/commons-landmarks.js'
import { roomProjection } from '../tools/room-projection.js'

const shot = indoorViews.find((v) => v.code === 'commons')
const { model, nav } = photoPlace(shot)

test('The film fits two counters and the glass without moving the earlier photo viewpoints', () => {
  const { n, w, median, maximum } = roomProjection('commons', 980, commonsMarks)
  assert.equal(n, 35)
  assert.equal(w, 980)
  assert.ok(median < 2.2 && maximum < 6)
  assert.equal(shot.film, true)
  assert.equal(shot.captured, undefined)
  assert.equal(frameForRoom('student-center', 'atrium').code, 'lobby')
  assert.equal(frameForRoom('student-center', 's1office'), shot)
  assert.equal(frameForRoom('student-center', 's1front').code, 'reslife')
})

test('The second counter follows the wall and return on the first-floor diagram', () => {
  // As in life-desk.test.js, align the rotated FA-2 sheet at 6×.
  const x = (u) => -23.65 + ((u - 2846) * 5.999) / 219
  const z = (v) => 5.64 + ((v - 2015) * 4.939) / 211
  const tops = model.pieces.filter((p) => p.room === 'atrium' && p.mat === 'stone #d2c9b7')
  const front = tops.find((p) => p.y > 1 && p.w > 3),
    side = tops.find((p) => p.d > 0.78)
  assert.ok(Math.abs(front.x - front.w / 2 - x(3223)) < 0.055)
  assert.ok(Math.abs(front.x + front.w / 2 - x(3348)) < 0.083)
  assert.ok(Math.abs(front.z - front.d / 2 - z(1961)) < 0.039)
  assert.ok(Math.abs(side.z + side.d / 2 - z(2010)) < 0.05)
  assert.ok(side.x - side.w / 2 >= front.x - front.w / 2 - 0.003)
  for (const x of [-13, -11, -10.32]) {
    assert.ok(nav.open(x, 3.801))
    assert.ok(!nav.open(x, 4.493))
  }
  const glass = model.pieces.find((p) => p.room === 'atrium' && p.mat === 'glass #d1e1e2')
  assert.ok(glass.y - glass.h / 2 < 0.09 && glass.y + glass.h / 2 > 2.51)
  assert.equal(model.lights.filter((l) => l.specular === 'cove').length, 6)
})

test('The sofa, glass and return leave the route to the office and lost property open', () => {
  for (const t of ['Lost and Found', 'lost & found', 'Lost property', 'RLO'])
    assert.equal(findRooms(t)[0].r.id, 's1front')
  assert.ok(model.panels.some((p) => p.room === 's1office' && p.key.startsWith('LOST & FOUND')))
  const gray = model.seats.filter((p) => p.room === 'atrium' && p.y === 0.445)
  assert.equal(gray.length, 5)
  for (const p of gray) {
    assert.ok(!nav.open(p.x, p.z))
    assert.ok(nav.open(p.x + 0.83 * Math.sin(p.a), p.z + 0.83 * Math.cos(p.a)))
  }
  const point = (x, z) => ({ x, z })
  const desk = point(-19.493, 6.291),
    passage = point(-22.464, 8.517),
    shelf = point(-14, 6.585)
  for (const [from, to] of [
    [point(shot.pose[0], shot.pose[2]), desk],
    [desk, shelf],
    [passage, desk],
    [desk, point(-13, 3.719)],
  ]) {
    const path = nav.route(from, to)
    assert.ok(path.length)
    for (let i = 1; i < path.length; i++) {
      assert.ok(nav.canWalk(path[i - 1], path[i]))
      assert.ok(nav.canWalk(path[i], path[i - 1]))
    }
  }
})

test('Upholstery rounds over without opening cracks or exceeding the seat frame', () => {
  const forms = new Set(
    model.pieces
      .filter((p) => p.kind === 'soft')
      .map(cushionShape)
      .filter(Boolean),
  )
  assert.deepEqual(forms, new Set(['ottoman', 'backrest', 'cushion']))
  for (const form of forms) {
    let previous = Infinity
    for (const compact of [false, true]) {
      const geo = paddedSurface(form, compact)
      const { normal, position } = geo.attributes
      const { array } = geo.index
      const edges = new Map()
      assert.ok(array.length < previous)
      previous = array.length
      for (let i = 0; i < array.length; i++) {
        const a = array[i],
          b = array[i % 3 === 2 ? i - 2 : i + 1]
        const edge = Math.min(a, b) * position.count + Math.max(a, b)
        edges.set(edge, (edges.get(edge) || 0) + 1)
      }
      assert.deepEqual([...new Set(edges.values())], [2])
      const p = new Vector3(),
        v = new Vector3()
      for (let i = 0; i < position.count; i++) {
        p.fromBufferAttribute(position, i)
        v.fromBufferAttribute(normal, i)
        assert.ok(Math.abs(v.length() - 1) < 1e-5 && p.dot(v) > 0)
        assert.ok(Math.max(...p.toArray().map(Math.abs)) < 0.506)
      }
      geo.dispose()
    }
  }
})

test('Forearm twist leaves the fingers fixed on the page', () => {
  const elbow = new Bone(),
    wrist = new Bone(),
    tip = new Bone()
  elbow.add(wrist)
  wrist.add(tip)
  elbow.rotation.set(0.42, -0.49, 0.86)
  wrist.position.set(0.001, -0.244, 0.027)
  tip.position.set(-0.028, -0.183, 0.059)
  for (const angle of [-3.17, -0.84, 0.633, 3.41]) {
    wrist.rotation.set(-0.139, angle, 0.17)
    const q = wrist.getWorldQuaternion(new Quaternion())
    const p = tip.getWorldPosition(new Vector3())
    const before = elbow.quaternion.clone()
    relaxWrist({ sides: [{ elbow, wrist }] })
    assert.ok(before.angleTo(elbow.quaternion) > 0.125)
    assert.ok(p.distanceTo(tip.getWorldPosition(new Vector3())) < 1e-10)
    assert.ok(q.angleTo(wrist.getWorldQuaternion(new Quaternion())) < 1e-6)
  }
})

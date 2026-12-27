import test from 'node:test'
import assert from 'node:assert/strict'
import { changeScale } from '../src/interior/plan-control.js'
import { projection, pickRoom, planAnchor } from '../src/interior/map.js'
import { directory } from '../src/interior/catalog.js'
import { contains } from '../src/interior/model.js'

test('A pinched plan keeps the same floor point under the moving fingers, then fits again', () => {
  let n = 0
  for (const [w, h] of [
    [277, 99],
    [335, 272],
    [545, 462],
    [719, 220],
  ]) {
    for (const { floors } of directory)
      for (const f of floors) {
        const focus = { zoom: 1, x: f.x, z: f.z }
        const origin = projection(w, h, f, 'plan', null, focus)
        const [x, y] = origin.point(f.x + f.w * 0.124, f.z - f.d * 0.039)
        const target = { x: x + 1, y: y - 1 }
        const pose = changeScale(w, h, f, focus, 2.94, { x, y }, target)
        const moved = projection(w, h, f, 'plan', null, pose)
        const before = origin.local(x, y),
          after = moved.local(target.x, target.y)
        assert.ok(Math.hypot(before.x - after.x, before.z - after.z) < 1e-8, f.id)
        const reset = changeScale(w, h, f, pose, 0.081, target)
        assert.deepEqual(reset, focus)
        n++
      }
  }
  assert.ok(n >= 180)
})

test('A room on the enlarged floor drawing can be selected at the same pixel at multiple screen sizes', () => {
  let n = 0
  for (const [width, height] of [
    [282, 151],
    [553, 389],
  ]) {
    const c = { getBoundingClientRect: () => ({ width, height, left: 28.6, top: 78.12 }) }
    for (const b of directory)
      for (const f of b.floors)
        for (const r of f.rooms) {
          const { x, z } = planAnchor(r)
          assert.ok(contains(r.points, x, z), b.id + ' ' + r.id)
          const focus = { zoom: 6.61, x, z }
          const hit = pickRoom(c, f, 28.6 + width / 2, 78.12 + height / 2, focus)
          assert.equal(hit?.id, r.id, b.id + ' ' + r.id)
          n++
        }
  }
  assert.ok(n >= 1900)
})

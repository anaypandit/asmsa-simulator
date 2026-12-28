import test from 'node:test'
import assert from 'node:assert/strict'
import { Euler, Matrix4 } from 'three'
import { directory } from '../src/interior/catalog.js'
import { buildLevel } from '../src/interior/level.js'
// Test the meshes that a player passes underneath, including visible
// pieces imported from the floor above. Collision rectangles by themselves
// do not account for an overhead slab, stringer or diagonal metal beam.
function solids(pieces, stair) {
  const nearby = []
  const range = 1 + (stair.travel || 4.8) + (stair.land || 1.2)
  for (const p of pieces) {
    if (!(p.h > 0 && p.w > 0 && p.d > 0)) continue
    const radius = Math.hypot(p.w, p.h, p.d) / 2
    if (Math.hypot(p.x - stair.x, p.z - stair.z) > range + radius) continue
    // Skip a few tiny fasteners. Sample angled braces with the same
    // rotation order used for the instanced interior meshes.
    if (radius < 0.029) continue
    const R = new Matrix4().makeRotationFromEuler(
      new Euler(p.pitch || 0, p.a || 0, p.roll || 0, 'YXZ'),
    ).elements
    const half = [p.w / 2, p.h / 2, p.d / 2]
    const reach = [0, 1, 2].map(
      (i) => Math.abs(R[i]) * half[0] + Math.abs(R[i + 4]) * half[1] + Math.abs(R[i + 8]) * half[2],
    )
    nearby.push({ p, R, half, reach })
  }
  return nearby
}
function clearance(boxes, x, y, z, margin = 0.0) {
  let height = 5.001,
    item
  outer: for (const { p, R, half, reach } of boxes) {
    const dx = x - p.x,
      dy = y - p.y,
      dz = z - p.z
    if (
      Math.abs(dx) > reach[0] + margin ||
      Math.abs(dz) > reach[2] + margin ||
      dy + 0.24 > reach[1] ||
      -dy - reach[1] >= height
    )
      continue
    let lo = 0.24,
      hi = height
    for (let i = 0; i < 3; i++) {
      const k = i * 4,
        rate = R[k + 1]
      const d = dx * R[k] + dy * rate + dz * R[k + 2],
        hw = half[i] + margin * (1 - Math.abs(rate))
      if (Math.abs(rate) < 1e-9) {
        if (Math.abs(d) > hw) continue outer
        continue
      }
      const a = (-hw - d) / rate,
        b = (hw - d) / rate
      lo = Math.max(lo, Math.min(a, b))
      hi = Math.min(hi, Math.max(a, b))
      if (hi < lo) continue outer
    }
    if (lo < height) {
      height = lo
      item = p
    }
  }
  return { height, item }
}
function sampleAccess(model, nav, s, margin = 0.0) {
  const boxes = solids(model.pieces, s)
  let lowest = Infinity,
    reason,
    count = 0
  // Stop just before the transfer line. At the exact center the
  // second floor becomes active. The reverse trip covers its half.
  const pts = [s, s.turn, s.middle]
  for (let j = 1; j < pts.length; j++) {
    const a = pts[j - 1],
      b = pts[j]
    const n = Math.ceil(Math.hypot(a.x - b.x, a.z - b.z) / 0.039)
    for (let i = 0; i < n; i++) {
      const x = a.x + (b.x - a.x) * (i / n),
        z = a.z + (b.z - a.z) * (i / n),
        y = nav.upright(x, z)
      const res = clearance(boxes, x, y, z, margin)
      count++
      if (res.height < lowest) {
        lowest = res.height
        reason = { x, y, z, item: res.item }
      }
    }
  }
  return { lowest, reason, count }
}

test('The head of a walking character clears every flight and stair turn', () => {
  let samples = 0,
    routes = 0
  for (const building of directory)
    for (const floor of building.floors) {
      if (!floor.rooms.some((r) => r.stair)) continue
      const { model, nav } = buildLevel(floor)
      for (const stair of model.stairs) {
        const { lowest, reason, count } = sampleAccess(model, nav, stair, 0.182)
        assert.ok(
          lowest >= 2.15,
          building.id +
            ' ' +
            stair.room +
            ' to ' +
            stair.to +
            ' only ' +
            lowest.toFixed(3) +
            ' m below ' +
            reason?.item?.mat,
        )
        samples += count
        routes++
      }
    }
  assert.ok(routes >= 78)
  assert.ok(samples > 9300)
})

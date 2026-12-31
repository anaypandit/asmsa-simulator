import test from 'node:test'
import assert from 'node:assert/strict'
import { ShapeUtils, Vector2 } from 'three'
import { cameraDistance, cameraRay } from '../src/camera.js'
import { blocked, bounds, surface, trees } from '../src/campus.js'
import { plates, roofEcho, visibleTree } from '../src/district-returns.js'
import { nearbyCover } from '../src/skyline.js'
import { outlines } from '../src/skyline-data.js'

function checkPlates(index, heights) {
  const record = outlines[index],
    parts = plates(record)
  const area = (ring) => -ShapeUtils.area(ring.map((p) => new Vector2(...p)))
  assert.deepEqual(
    parts.map((row) => row[0]),
    heights,
  )
  let total = 0,
    outer = 0,
    shared = 0
  const source = record[6]
  for (const [h, , , , , , foot, detail] of parts) {
    assert.ok(area(foot) > 0)
    total += area(foot)
    for (let i = 0; i < foot.length; i++) {
      const a = foot[i],
        b = foot[(i + 1) % foot.length]
      const level = detail.against[i]
      if (level == null) {
        outer += Math.hypot(a[0] - b[0], a[1] - b[1])
        continue
      }
      // The matching edge goes the other way. Only the higher of
      // two incident roofs can emit a vertical face on this seam.
      const adjacent = parts.find((row) => row[0] === level)
      const other = adjacent[6]
      const j = other.indexOf(b)
      assert.ok(j >= 0)
      assert.equal(other[(j + 1) % other.length], a)
      assert.equal(adjacent[7].against[j], h)
      if (h > level) shared++
    }
  }
  const length = source.reduce((n, [x, z], i) => {
    const [u, v] = source[(i + 1) % source.length]
    return n + Math.hypot(x - u, z - v)
  }, 0)
  assert.equal(shared, parts.length - 1)
  assert.ok(Math.abs(total - area(source)) < 0.000001)
  assert.ok(Math.abs(outer - length) < 0.000001)
}

test('The Central Avenue block keeps its complete perimeter and only exposed steps between roofs', () => {
  checkPlates(98, [-3.07, -4.96, -2.49, -5.82])
  checkPlates(99, [-6.57, -10.3, 16.46])
  const tower = plates(outlines[99])[2]
  const [x, z] = tower[6][1]
  const project = tower[7].street
  for (const [i, deck] of [-6.65, -4.07, -1.46, 1.13, 3.74, 6.33, 8.93].entries()) {
    assert.ok(Math.abs(project(1, [x, deck, z])[1] - i) < 0.01)
  }
})

test('Only audited roof echoes disappear and none have a walkable trunk', () => {
  const skipped = trees.filter((t) => !visibleTree(t))
  assert.equal(skipped.length, 31)
  for (const [x, z, , , detail] of skipped) {
    assert.ok(!detail)
    assert.ok(Math.max(bounds[0] - x, bounds[1] - z, x - bounds[2], z - bounds[3]) > 6)
    assert.ok(blocked(x, z))
  }
  const { source, read } = nearbyCover()
  let n = 0
  for (let i = 0; i < source.length; i++) {
    const p = read(i)
    if (p && roofEcho(p.x, p.z)) {
      assert.ok(blocked(p.x, p.z))
      n++
    }
  }
  assert.equal(n, 14)
  assert.ok(roofEcho(126.25, 133.25)) // cupola
  assert.ok(roofEcho(131.75, 132.75)) // pediment
  assert.ok(roofEcho(130.25, 138.75)) // curved porch
  assert.ok(roofEcho(124.75, 140.75)) // side gable
  assert.ok(visibleTree([126.25, 133.25, 15, 4, {}])) // authored crowns always win
  assert.ok(visibleTree([128.75, 126.75, 18.8, 6])) // adjacent live canopy
})

test('At the southern limit the chase camera stops at the house, including gaps between false trunks', () => {
  for (const [x, expected] of [
    [106.25, 7.44],
    [110.75, 6.66],
    [113.75, 6.14],
    [116.25, 4.19],
    [121.25, 7.57],
    [125.25, 7.44],
  ]) {
    const z = 119,
      target = { x, y: surface(x, z) + 1.27, z }
    assert.ok(!blocked(x, z))
    const gap = cameraDistance(target, cameraRay(Math.PI, 0.095), 10)
    assert.ok(Math.abs(gap - expected) < 0.14, [x, gap])
    assert.equal(cameraDistance(target, cameraRay(Math.PI, 0.095), 4), 4)
  }
})

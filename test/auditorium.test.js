import test from 'node:test'
import assert from 'node:assert/strict'
import { blocked, sites, surface, dist, trees, ground } from '../src/campus.js'
import { local, world, chapelAxis } from '../src/layout.js'
import { loadingEdge, stairBank, yardFlight } from '../src/auditorium.js'
import { navigatorTo } from '../src/route.js'
import { follow } from '../src/walk.js'

test('Both flights beside Selig descend in even steps between the approach levels', () => {
  const lawn = (v) => world(chapelAxis, 6.16, v)
  const yard = (u) => world(chapelAxis, u, 26.22)
  for (const [pos, from, to, count] of [
    [lawn, 20.36, 21.31, 3],
    [yard, 14.06, 17.21, 10],
  ]) {
    let steps = 0
    let previous = surface(...pos(from))
    for (let a = from; a < to; a += 0.013) {
      const p = pos(a)
      assert.ok(!blocked(...p, 0.416))
      const y = surface(...p)
      const d = previous - y
      if (d > 0.07) {
        assert.ok(d > 0.114 && d < 0.176)
        steps++
      } else assert.ok(Math.abs(d) < 0.018)
      previous = y
    }
    assert.equal(steps, count)
  }
  for (const wall of [loadingEdge, stairBank]) {
    for (const { a, b } of wall.spans) assert.ok(blocked((a.x + b.x) / 2, (a.z + b.z) / 2, 0.316))
  }
})

test('The side landing stays on the upper surface of the cut and drains down to the bank', () => {
  for (const [v, expected] of [
    [17.5, 0.45],
    [18.25, 0.44],
    [19, 0.38],
    [20.5, 0.16],
    [21.25, 0.09],
    [22, 0],
    [22.75, -0.08],
  ]) {
    const h = surface(...world(chapelAxis, 8.52, v))
    assert.ok(Math.abs(h - expected) < 0.08, 'unexpected dip at ' + v)
  }
})

test('The Cedar Wing and the Student Center connect via the short flight in both directions', () => {
  for (const [a, b] of [
    [7, 0],
    [0, 7],
  ]) {
    const p = { ...sites[a], yaw: 0, face: 0 }
    const route = navigatorTo(sites[b])(p).slice(1)
    const treads = new Set()
    let length = 0
    while (route.length && length < 146) {
      const prev = { ...p }
      assert.ok(follow(p, route, 3.85 / 30, 1 / 30))
      const [u, v] = local(chapelAxis, p.x, p.z)
      if (u > yardFlight.start && u < 16.905 && v > 25 && v < 27) {
        assert.ok(v > 26.02 && v < 26.51)
        treads.add(surface(p.x, p.z))
      }
      const step = dist(prev, p)
      assert.ok(step > 0)
      length += step
    }
    assert.equal(treads.size, 9)
    assert.ok(dist(p, sites[b]) < 0.01)
  }
})

test('The individually fitted crowns stay above their trunks, including on the slope', () => {
  const fitted = trees.filter((t) => t[4]?.clumps)
  assert.equal(fitted.length, 18)
  let n = 0
  for (const [x, z, h, r, crown] of fitted) {
    assert.ok(crown.low > ground(x, z) + 1.5)
    assert.ok(Math.abs(crown.peak - ground(x, z) - h) < 0.002)
    assert.ok(Math.hypot(x - crown.cx, z - crown.cz) < r)
    for (const [u, y, v, width] of crown.clumps) {
      assert.ok(y >= crown.low && y <= crown.peak && width > 0)
      assert.ok(Math.hypot(u - crown.cx, v - crown.cz) < r * 2)
      n++
    }
  }
  assert.equal(n, 1349)
})

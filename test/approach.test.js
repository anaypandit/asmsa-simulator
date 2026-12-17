import test from 'node:test'
import assert from 'node:assert/strict'
import { incline, slab, stations } from '../src/plaza-walk.js'
import { navigatorTo, clear } from '../src/route.js'
import { follow } from '../src/walk.js'
import { blocked, bounds, dist, flagpoles, surface } from '../src/campus.js'
import { datum } from '../src/elevation.js'
import { chapelAxis, cicAxis, driveEnclosure, world } from '../src/layout.js'
import { plazaPoint, plazaStairs, chapelFlight } from '../src/landings.js'

// These are regression checks for the junction of two modeled surfaces.
// They measure agreement with our geometry, not real door-sill heights.
test('The entrance aprons and their thresholds agree across the opening', () => {
  const frame = { x: 0, z: 0, a: 0 }
  for (const [name, axis, u, v, top] of [
    ['North wing', frame, -81.08, -16.41, 213.03],
    ['South wing', frame, -81.08, 16.53, 213.13],
    ['Lounge', frame, -41.98, -4.36, 213.15],
    ['CIC main', cicAxis, 14.77, -11.32, 193.895],
    ['CIC rear', cicAxis, 12.11, 20.61, 194.12],
    ['CIC west', cicAxis, -7.76, -12.22, 195.28],
  ]) {
    for (const across of [-0.88, 0, 0.88]) {
      const [x, z] = axis === frame ? [u, v + across] : world(axis, u + across, v)
      assert.ok(Math.abs(surface(x, z) + datum - top) < 0.094, name + ' sill')
    }
  }
})
test('Three separate risers lead up to the chapel landing and both pots are solid', () => {
  for (const [a, b, y] of chapelFlight) {
    const [x, z] = world(chapelAxis, -0.21, (a + b) / 2)
    assert.equal(surface(x, z), y)
    assert.equal(blocked(x, z), false)
  }
  for (const sign of [-1, 1]) assert.ok(blocked(...world(chapelAxis, -0.21 + sign * 0.964, 19.57)))
  for (let v = 20.88; v > 17.19; v -= 0.04)
    assert.equal(blocked(...world(chapelAxis, -0.21, v), 0.6), false)
})
test('The outside CIC rails close the sides of the stair and leave three clear runs', () => {
  for (const r of [7.65, 8.53, 9.16, 9.86]) {
    for (const a of [-1.13, 0.403]) assert.ok(blocked(...plazaPoint(r, a)))
    for (const [lo, hi] of plazaStairs) assert.equal(blocked(...plazaPoint(r, (lo + hi) / 2)), false)
  }
  for (const [x, z] of flagpoles) assert.ok(blocked(x, z))
})
test('Unobstructed walking samples do not cross a drop higher than a riser', () => {
  let sampled = 0
  // The controller advances in segments at most 13 cm long. Test a
  // campus-wide 25 cm lattice plus a denser grid at the entrances.
  function sweep(x0, z0, x1, z1, step) {
    for (let z = z0; z < z1; z += step)
      for (let x = x0; x < x1; x += step) {
        if (blocked(x, z)) continue
        const y = surface(x, z)
        if (
          (!blocked(x + 0.13, z) && Math.abs(surface(x + 0.13, z) - y) > 0.225) ||
          (!blocked(x, z + 0.13) && Math.abs(surface(x, z + 0.13) - y) > 0.225)
        )
          assert.fail('abrupt change near ' + x + ', ' + z)
        sampled++
      }
  }
  sweep(...bounds, 0.25)
  sweep(36, -8, 43, -2, 0.04)
  sweep(125, 47, 146, 78, 0.06)
  sweep(100, 93, 146, 119, 0.061)
  sweep(-86, -21, -79, 21, 0.09)
  assert.ok(sampled > 480000)
})

test('The plaza incline uses the same grade for the slab and the controller', () => {
  assert.equal(stations.length, 13)
  for (const { vertices } of slab) {
    const [x, y, z] = vertices[0].map((_, i) => vertices.reduce((s, p) => s + p[i] / 3, 0))
    assert.ok(Math.abs(surface(x, z) - y) < 0.0001)
  }
  const levels = incline.map(([x, z]) => surface(x, z) + datum)
  assert.ok(levels[1] > 193.74 && levels[1] < 193.87)
  assert.ok(Math.abs(levels[10] - 193.05) < 0.04)
  assert.ok(levels.at(-2) < 192.32 && levels.at(-2) > 192.18)
  for (let i = 2; i < levels.length; i++) {
    const [x, z] = incline[i - 1],
      [u, v] = incline[i]
    assert.ok(clear({ x, z }, { x: u, z: v }, 0.6))
    assert.ok(levels[i] <= levels[i - 1] + 0.003)
  }
})
test('The planner takes the curved incline from either end and rounds the elbow', () => {
  const points = incline.map(([x, z]) => ({ x, z }))
  for (const [start, goal] of [
    [points[0], points.at(-1)],
    [points.at(-1), points[0]],
  ]) {
    const plan = navigatorTo(goal)
    for (const fps of [12, 30, 60]) {
      const p = { ...start, yaw: 0, face: 0 },
        trail = plan(p).slice(1)
      let near = Infinity
      for (let ticks = 0; ticks < fps * 12 && trail.length; ticks++) {
        const y = surface(p.x, p.z)
        assert.ok(follow(p, trail, 3.5 / fps, 1 / fps))
        assert.ok(Math.abs(surface(p.x, p.z) - y) < 0.12)
        near = Math.min(near, dist(p, points[10]))
      }
      assert.ok(near < 0.86 && dist(p, goal) < 0.01)
    }
  }
})

test('The steps in the CIC retaining wall are solid and the drive stays clear to Whittington', () => {
  for (const w of driveEnclosure)
    for (let k = -4; k <= 4; k++) assert.ok(blocked(...world(w, (w.w * k) / 9, 0)))
  const where = (u, v) => {
    const [x, z] = world(cicAxis, u, v)
    return { x, z }
  }
  const points = [
    [-21, 25.99],
    [-10.42, 25.22],
    [4.9, 24.12],
    [16.37, 23.34],
    [22.47, 22.81],
  ].map((p) => where(...p))
  for (let i = 1; i < points.length; i++) assert.ok(clear(points[i - 1], points[i], 0.6))
  assert.equal(blocked(...world(cicAxis, -18.73, 14.56)), true)
  assert.equal(blocked(...world(cicAxis, -21.04, 13.2), 0.6), false)
})

import test from 'node:test'
import assert from 'node:assert/strict'
import { blocked, cars, curbCars, dist, paths, surface, trees, obstacles } from '../src/campus.js'
import { world, inside, local, buildings } from '../src/layout.js'
import { alumniWall, alumniBend } from '../src/alumni.js'
import { contextFootprints } from '../src/neighbors.js'
import { terraceWall, academicWell } from '../src/pine-terrace.js'
import { cedarCuts, cedarSidewalk, cedarTreads, eastLip, flight } from '../src/cedar-lots.js'
import { channel, crossings, parkingRows, streetDistance } from '../src/grounds.js'
import { clear, navigatorTo, roadEdge } from '../src/route.js'
import { follow } from '../src/walk.js'
import { vehicles, suspension } from '../src/vehicles.js'

test('The two Cedar lots connect by a stair with clear railings and a level upper exit', () => {
  assert.equal(cedarTreads.length, 16)
  assert.equal(cedarTreads.at(-1).y, flight.high)
  assert.ok(blocked(-15, flight.end - 0.16)) // solid guard across the far end
  for (const t of cedarTreads) {
    for (let z = t.z + 0.012; z < Math.min(t.end, flight.end - 0.429); z += 0.074) {
      for (let x = -15.22; x <= -14.78; x += 0.044) {
        assert.equal(blocked(x, z), false)
        assert.equal(surface(x, z), t.y)
      }
    }
  }
  const ends = [
    { x: -15, z: -73.146 },
    { x: -17.54, z: -67.5 },
  ]
  for (const [i, start] of ends.entries()) {
    const goal = ends[1 - i]
    const path = navigatorTo(goal)(start)
    assert.ok(path.length >= 3 && path.length < 9)
    assert.ok(path.some((p) => p.z > flight.top && p.x > flight.left && p.x < flight.right))
    for (const fps of [15, 30, 60, 144]) {
      const p = { ...start, yaw: 0, face: 0 },
        trail = path.slice()
      for (let j = 0; j < 3 * fps && trail.length; j++) {
        assert.ok(follow(p, trail, 6.4 / fps, 1 / fps))
        assert.ok(!blocked(p.x, p.z))
      }
      assert.ok(dist(p, goal) < 0.002)
    }
  }
})
test('No drop along a retaining wall is a shortcut into the other lot', () => {
  let checks = 0
  for (const cut of [...cedarCuts, terraceWall, academicWell, alumniWall, alumniBend]) {
    for (const span of cut.spans) {
      if (cut === eastLip && span === cut.spans.at(-1)) continue // the upper landing crosses here
      const { a, b, len } = span
      for (let j = 0; j <= Math.ceil(len * 8); j++) {
        const t = j / Math.ceil(len * 8),
          x = a.x + t * (b.x - a.x),
          z = a.z + t * (b.z - a.z)
        assert.ok(blocked(x, z), [x, z].join(', '))
        checks++
      }
    }
  }
  assert.ok(checks > 1400)
  // Shared vertices on a concave return used to switch the choice
  // of upper and lower height between two adjacent walkable samples.
  for (let x = 38.5; x < 40.3; x += 0.025)
    for (let z = -70.56; z < -68.51; z += 0.025) {
      if (blocked(x, z)) continue
      for (const [u, v] of [
        [x + 0.13, z],
        [x, z + 0.13],
        [x + 0.09, z + 0.09],
        [x + 0.09, z - 0.09],
      ]) {
        if (!blocked(u, v)) assert.ok(Math.abs(surface(x, z) - surface(u, v)) < 0.225)
      }
    }
})
test('Cedar sidewalk and parking approaches have route clearance past every pole, wall and car', () => {
  const from = paths.findIndex((line) => line === cedarSidewalk)
  assert.ok(from >= 3)
  for (const line of paths.slice(from - 3)) {
    for (let i = 1; i < line.length; i++) {
      const [x, z] = line[i - 1],
        [u, v] = line[i]
      assert.ok(clear({ x, z }, { x: u, z: v }, 0.66))
    }
  }
  for (const [x, z] of cedarSidewalk) {
    assert.ok(roadEdge(x, z) > 0.99)
    assert.ok(Math.abs(roadEdge(x, z) - streetDistance(x, z)) < 1e-7)
  }
  for (const b of [...buildings, ...contextFootprints]) {
    for (const [x, z] of trees) assert.ok(!inside(b, x, z, 0.214), 'Tree near ' + [x, z])
  }
})
test('Tires follow the slope and parked cars stay in their bays, clear of access aisles', () => {
  const found = new Set()
  for (const [x, z, n, a, pitch = 2.83, depth = 5.06, stop = 0, marked = 0, bay = 0] of parkingRows) {
    const row = { x, z, a }
    for (const c of cars) {
      const [u, v] = local(row, c.x, c.z)
      if (Math.abs(v) > 0.001 || Math.abs(u) > (pitch * n) / 2) continue
      const spot = u / pitch + (n - 1) * 0.5
      assert.ok(Math.abs(spot - Math.round(spot)) < 0.001)
      assert.ok(Math.round(spot) < n - marked)
      assert.ok(!found.has(c))
      found.add(c)
      assert.ok(Math.abs(Math.sin(c.a - a - bay)) < 1e-6)
      assert.ok(pitch * Math.cos(bay) - c.w > 0.74)
      assert.ok(depth > c.d + 0.45)
      const { point, wheels, r } = suspension(c)
      for (const w of wheels) {
        assert.ok(Math.abs(point(w.u, w.v, 0)[1] - w.y) < 0.046)
        if (stop) assert.ok(depth / 2 - 0.55 - 0.104 > Math.abs(w.v) + r + 0.074)
      }
      for (const i of [-1, 1])
        for (const j of [-1, 1]) {
          const [X, Z] = world(c, i * c.w * 0.5, j * c.d * 0.5)
          assert.ok(streetDistance(X, Z) > 1)
          assert.ok(!obstacles.some((b) => b !== c && inside(b, X, Z, 0.018)))
        }
    }
  }
  assert.ok(found.size > 35)
  assert.equal(found.size, cars.length)
})
test('Every vehicle body has finite frames, wheel geometry and non-degenerate faces', () => {
  const types = new Set()
  let faces = 0
  function valid(p) {
    assert.ok(p.length === 3 && p.every(Number.isFinite))
  }
  vehicles(
    {
      shape: (kind, x, y, z, w, h, d) => {
        valid([x, y, z])
        assert.ok(w > 0 && h > 0 && d > 0)
      },
      poly: (pts) => {
        for (const p of pts) valid(p)
        for (let i = 2; i < pts.length; i++) {
          const diff = (p) => p.map((v, j) => v - pts[0][j])
          const [x, y, z] = diff(pts[i - 1]),
            [a, b, c] = diff(pts[i])
          assert.ok(Math.hypot(y * c - z * b, z * a - x * c, x * b - y * a) > 1e-8)
          faces++
        }
      },
      beam: (p, q, w) => {
        valid(p)
        valid(q)
        assert.ok(w > 0)
      },
      flush: () => {},
    },
    cars.filter((c) => {
      if (types.has(c.type)) return false
      types.add(c.type)
      return true
    }),
  )
  assert.equal(types.size, 5)
  assert.ok(faces > 500)
})

test('Whittington curb parking sits on asphalt and leaves the measured crossing open', () => {
  function onAsphalt(x, z) {
    let inside = false
    for (let i = 0, j = channel.length - 1; i < channel.length; j = i++) {
      const [a, b] = channel[i],
        [c, d] = channel[j]
      if (b > z != d > z && x < a + ((z - b) * (c - a)) / (d - b)) inside = !inside
    }
    return inside
  }
  const [x, z, a, span, width, count] = crossings.at(-1)
  assert.equal(count, 19)
  assert.ok(Math.abs(z + 83.45) < 0.05)
  for (const car of curbCars) {
    const { point, wheels } = suspension(car)
    for (const wheel of wheels) assert.ok(Math.abs(point(wheel.u, wheel.v, 0)[1] - wheel.y) < 0.046)
    for (const i of [-1, 1])
      for (const j of [-1, 1]) {
        const [X, Z] = world(car, (i * car.w) / 2, (j * car.d) / 2)
        assert.ok(onAsphalt(X, Z))
        assert.ok(!inside({ x, z, a, w: width, d: span }, X, Z, 0.4))
        assert.ok(!obstacles.some((b) => b !== car && inside(b, X, Z, 0.023)))
      }
  }
})

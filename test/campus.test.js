import { bridge, chapelAxis } from '../src/layout.js'
import { toUTM, datum } from '../src/elevation.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {
  home,
  random,
  bounds,
  surface,
  plazaSteps,
  cars,
  paths,
  sites,
  move,
  dist,
  blocked,
  ground,
  buildings,
  world,
  local,
  trees,
  lamps,
  roads,
} from '../src/campus.js'
import { navigatorTo, clear, roadEdge, crossingAt } from '../src/route.js'
import { follow } from '../src/walk.js'
import { cameraDistance, cameraRay } from '../src/camera.js'

test('Every preset and the free-walk spawn have clearance', () => {
  assert.equal(sites.length, 12)
  for (const p of [home, ...sites]) assert.ok(!blocked(p.x, p.z, 0.8), p.name)
})
test('All destinations are connected by traversable routes', () => {
  for (const end of sites) {
    const route = navigatorTo(end)
    for (const start of [home, ...sites]) {
      const p = { ...start }
      const line = route(p)
      assert.ok(line.length > 0, end.name)
      for (const q of line.slice(1)) {
        assert.ok(clear(p, q), end.name)
        move(p, q.x - p.x, q.z - p.z)
        assert.ok(dist(p, q) < 0.001, end.name)
      }
      assert.ok(dist(p, end) < 0.001)
    }
  }
})
test('Movement cannot tunnel through buildings or exit the play area', () => {
  const p = { ...home }
  move(p, -160, 0)
  assert.ok(p.x > -0.7 && p.x < 0)
  move(p, 0, 255)
  assert.ok(!blocked(p.x, p.z))
  assert.ok(blocked(140, 155))
  assert.ok(blocked(-150, -60))
})
test('Footprints agree with collision tests and local transformations', () => {
  for (const b of buildings) {
    assert.ok(blocked(b.x, b.z))
    const [x, z] = world(b, b.w / 3, b.d / 4)
    const [u, v] = local(b, x, z)
    assert.ok(Math.abs(u - b.w / 3) < 1e-8)
    assert.ok(Math.abs(v - b.d / 4) < 1e-8)
  }
})
test('Terraces descend from the residences to Whittington', () => {
  assert.ok(ground(-55, 0) > ground(0, 0) + 6)
  assert.ok(ground(0, 0) > ground(140, 10) + 12)
  // A genuine cut bank can be steeper than 1:1. Check continuity at
  // sample seams without imposing a made-up maximum slope on the terrain.
  for (let x = bounds[0]; x < bounds[2]; x += 1.5)
    for (let z = -93; z < 119; z += 1.5) {
      assert.ok(Math.abs(ground(x + 0.0001, z) - ground(x - 0.0001, z)) < 0.005)
      assert.ok(Math.abs(ground(x, z + 0.0001) - ground(x, z - 0.0001)) < 0.005)
    }
})
test('Grid frame, scale and sampled elevations match the half-metre DEM', () => {
  assert.deepEqual(toUTM(0, 0), [494664.2, 3819717.6])
  const [east, north] = toUTM(100, 0)
  assert.ok(Math.abs(east - 494721.882) < 1e-6 && north < 3819717.6)
  for (const [x, z, y] of [
    [-55, 0, 213.26],
    [33.5, 0, 205.89],
    [0, 0, 206.49],
    [100, 30, 194.53],
    [145, 63, 192.06],
    [-120, 0, 216.86],
  ]) {
    assert.ok(Math.abs(ground(x, z) + datum - y) < 0.005)
  }
})
test('No foreground tree trunks or lamp posts in streets', () => {
  for (const [x, z] of [...trees, ...lamps])
    for (const [i, path] of roads.entries()) {
      for (let j = 1; j < path.length; j++) {
        const [a, b] = path[j - 1],
          [c, d] = path[j]
        const t = Math.min(
          1,
          Math.max(0, ((x - a) * (c - a) + (z - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2)),
        )
        assert.ok(
          Math.hypot(x - a - t * (c - a), z - b - t * (d - b)) > (i === 3 ? 2.6 : 3.65),
          [x, z].join(','),
        )
      }
    }
})
test('Automatic walks finish without clipping at variable frame rates', () => {
  for (const end of sites) {
    const path = navigatorTo(end)
    for (const start of [home, ...sites])
      for (const fps of [12, 30, 60]) {
        const p = { ...start, face: start.yaw }
        const trail = path(p).slice(1)
        let elapsed = 0
        while (dist(p, end) > 0.14 && elapsed < 135) {
          if (!follow(p, trail, 3.85 / fps, 1 / fps))
            assert.fail(
              'Collision from ' + (start.name || 'spawn') + ' to ' + end.name + ' at ' + fps + ' fps',
            )
          elapsed += 1 / fps
        }
        assert.ok(dist(p, end) < 0.15, 'Arrive at ' + end.name)
      }
  }
})
test('Student Center and CIC plaza treads agree with the walking surface', () => {
  for (const step of plazaSteps) assert.ok(Math.abs(surface(step.x, step.z) - step.y) < 0.002)
  for (const [x, h] of [
    [8.76, 0.092],
    [8.4, 0.241],
    [8.02, 0.39],
  ])
    assert.ok(Math.abs(surface(x, 0) - h) < 0.002)
})

test('Every landmark opens with a clear third-person camera', () => {
  for (const p of [home, ...sites]) {
    const pivot = { x: p.x, z: p.z, y: surface(p.x, p.z) + 1.27 }
    for (const pitch of [0.095, 0.34]) {
      const d = cameraDistance(pivot, cameraRay(p.yaw, pitch), 6)
      assert.equal(d, 6, (p.name || 'Courtyard') + ' at ' + pitch + ' radians, ' + d + ' m clear')
    }
  }
})
test('The overhead connector blocks a high camera, leaving the street clear', () => {
  const start = { x: bridge.x - 6, y: bridge.y + 1.2, z: bridge.z }
  assert.ok(cameraDistance(start, { x: 1, y: 0, z: 0 }, 10) < 6)
  assert.equal(cameraDistance({ ...start, y: bridge.y - 1.4 }, { x: 1, y: 0, z: 0 }, 10), 10)
})
test('Marked paths have clearance from trunks, posts and walls', () => {
  for (const [id, line] of paths.entries()) {
    for (let j = 1; j < line.length; j++) {
      const [x, z] = line[j - 1],
        [u, v] = line[j]
      assert.ok(clear({ x, z }, { x: u, z: v }, 0.6), 'Path ' + id + ' segment ' + j)
    }
  }
})
test('Landmark routes cross the painted roads within crosswalks', () => {
  for (const end of sites) {
    const route = navigatorTo(end)
    for (const start of [home, ...sites]) {
      const path = route(start)
      for (let j = 1; j < path.length; j++) {
        const a = path[j - 1],
          b = path[j],
          n = Math.ceil(dist(a, b) * 12)
        for (let i = 0; i < n; i++) {
          const x = a.x + ((b.x - a.x) * i) / n,
            z = a.z + ((b.z - a.z) * i) / n
          if (roadEdge(x, z) < 0)
            assert.ok(crossingAt(x, z), [start.name || 'Home', end.name, x, z].join(' '))
        }
      }
    }
  }
})

test('Random starting points with variable sprint frame times remain navigable', () => {
  const r = random(893)
  let starts = 0
  for (const end of sites) {
    const route = navigatorTo(end)
    for (let i = 0; i < 600; i++) {
      const p = {
        x: bounds[0] + r() * (bounds[2] - bounds[0]),
        z: bounds[1] + r() * (bounds[3] - bounds[1]),
        yaw: 1.3,
        face: 0,
      }
      if (blocked(p.x, p.z)) continue
      starts++
      const name = 'From ' + p.x + ', ' + p.z + ' to ' + end.name
      const trail = route(p).slice(1)
      assert.ok(trail.length, name)
      let prior = p
      for (const b of trail) {
        assert.ok(clear(prior, b), name)
        prior = b
      }
      for (let frame = 0; dist(p, end) > 0.14 && frame < 2000; frame++) {
        const dt = 0.064 + r() * 0.026
        assert.ok(follow(p, trail, 8.3 * dt, dt), name)
      }
      assert.ok(dist(p, end) <= 0.14, name)
    }
  }
  assert.ok(starts > 2000)
})

test('Routes can round a tree or wall to connect a narrow starting or ending point', () => {
  const target = sites[0]
  const out = navigatorTo(target)
  for (const [x, z] of [
    [-7.1935491086915135, 41.12089484371245],
    [131.76666666666668, 50.53333333333333],
    [-70.1, -86.6],
    [13.9, -43.9],
    [96.3, 37.4],
    [118.8, 62.1],
    [130, 55.9],
  ]) {
    const edge = { x, z }
    assert.ok(!blocked(x, z))
    for (const [start, goal, route] of [
      [edge, target, out],
      [target, edge, navigatorTo(edge)],
    ]) {
      const p = { ...start, yaw: 0, face: 0 }
      const trail = route(p)
      assert.ok(trail.length >= 2, 'Missing connection near ' + x + ', ' + z)
      for (let i = 1; i < trail.length; i++) assert.ok(clear(trail[i - 1], trail[i]))
      for (let i = 0; trail.length && i < 1500; i++) assert.ok(follow(p, trail, 0.43, 0.054))
      assert.ok(dist(p, goal) < 0.01)
    }
  }
})

test('A route starting beside the chapel avoids grazing the corner of a post', () => {
  const [x, z] = world(chapelAxis, -1.126, 17.414)
  const point = { x, z, yaw: 1.3, face: 0 }
  // The interval inside the padded post is shorter than a step. It used to
  // slip through the planner at just the wrong frame time.
  const [tx, tz] = world(chapelAxis, -0.355, 17.964)
  const other = { x: tx, z: tz }
  assert.equal(blocked(point.x, point.z), false)
  assert.equal(blocked(other.x, other.z), false)
  assert.equal(clear(point, other), false)
  assert.equal(clear(other, point), false)
  const route = navigatorTo(sites[7])(point)
  assert.ok(route.length > 1)
  const dt = 0.08195285415137187
  for (const speed of [1.3, 4.6, 8.3]) {
    const p = { ...point }
    const trail = route.slice(1)
    for (let n = 0; trail.length && n < 2000; n++) {
      assert.ok(follow(p, trail, speed * dt, dt))
      assert.ok(!blocked(p.x, p.z))
    }
    assert.ok(dist(p, sites[7]) < 0.02)
  }
})

test('Parked cars stay clear of the foreground at every arrival point', () => {
  for (const s of sites) for (const car of cars) assert.ok(dist(s, car) >= 8, s.name)
})

test('The Pine crossing connects the CIC sidewalk to the former hospital steps without a campus loop', () => {
  for (const [start, end, maxLength] of [
    [5, 10, 101],
    [4, 10, 180],
    [6, 7, 205],
    // The previous path cut straight through the flag wall and planting
    // bed. The exterior route now follows the stair and Pine sidewalk.
    [0, 9, 189],
    [5, 9, 327],
  ]) {
    for (const [a, b] of [
      [start, end],
      [end, start],
    ]) {
      const line = navigatorTo(sites[b])(sites[a])
      const length = line.slice(1).reduce((total, p, i) => total + dist(p, line[i]), 0)
      assert.ok(
        line.length > 1 && length >= dist(sites[a], sites[b]) - 0.001 && length < maxLength,
        [sites[a].name, sites[b].name, length].join(' '),
      )
      if (start === 0 && end === 9) {
        assert.ok(line.some(({ x, z }) => Math.abs(x + 1.845) < 0.51 && z > 36 && z < 44))
        assert.ok(line.some(({ x, z }) => x < -24 && x > -63 && z > 46 && z < 51))
        for (let i = 1; i < line.length; i++) {
          const p = line[i - 1],
            q = line[i]
          assert.ok(clear(p, q))
          for (let j = 0; j <= 40; j++) {
            const t = j / 40
            assert.ok(roadEdge(p.x + (q.x - p.x) * t, p.z + (q.z - p.z) * t) > 0.2)
          }
        }
      }
      if (start === 5 && end === 10) {
        let crossed = false
        for (let i = 1; i < line.length; i++) {
          const p = line[i - 1],
            q = line[i]
          if ((p.z - 9) * (q.z - 9) > 0 || p.z === q.z) continue
          const x = p.x + ((q.x - p.x) * (9 - p.z)) / (q.z - p.z)
          assert.ok(Math.abs(x - 138.21) < 1.18 && crossingAt(x, 9))
          crossed = true
        }
        assert.ok(crossed)
      }
    }
  }
})

import test from 'node:test'
import assert from 'node:assert/strict'
import {
  home,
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
import { navigatorTo, clear } from '../src/route.js'

test('Every preset and the free-walk spawn have clearance', () => {
  assert.equal(sites.length, 8)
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
  for (let x = -120; x < 154; x += 2)
    for (let z = -92; z < 114; z += 2) {
      assert.ok(Math.abs(ground(x + 0.05, z) - ground(x, z)) < 0.05)
      assert.ok(Math.abs(ground(x, z + 0.05) - ground(x, z)) < 0.05)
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
import { follow } from '../src/walk.js'
import { surface, plazaSteps } from '../src/campus.js'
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
  for (let i = 0; i < 3; i++) assert.ok(Math.abs(surface(7.9 - i * 0.45, 0) - 0.13 * (i + 1)) < 0.002)
})

import test from 'node:test'
import assert from 'node:assert/strict'
import { blocked, dist, footing, move, sites } from '../src/campus.js'
import { seligAxis, world } from '../src/layout.js'
import { westCamera, westCeiling } from '../src/selig-stair.js'
import { cameraDistance, cameraRay } from '../src/camera.js'
import { onFootRay } from '../src/orbit.js'
import { follow, gravity, headroom } from '../src/walk.js'
import { navigatorTo } from '../src/route.js'

function point(u, v) {
  const [x, z] = world(seligAxis, u, v)
  return { x, z, jump: 0, vy: 0, yaw: 0, face: 0 }
}
const wall = -17.73,
  outer = -21.68
const ascent = [
  [wall, 2.57],
  [wall, 0.82],
  [outer, 0.82],
  [outer, -0.86],
  [wall, -0.86],
  [wall, 0.82],
  [outer, 0.82],
  [outer, -0.86],
  [wall, -0.86],
  [wall, 0.82],
].map(([u, v]) => point(u, v))
function walk(p, q) {
  move(p, q.x - p.x, q.z - p.z)
}

test('The four Selig flights rise and descend independently at identical map coordinates', () => {
  const p = { ...ascent[0] }
  const levels = [0.377, 2.072, 3.493, 5.048, 6.478]
  for (const line of [ascent, ascent.toReversed()]) {
    const trail = line.slice(1)
    let changes = 0,
      limit = 1300
    while (trail.length && limit-- > 0) {
      const y = footing(p)
      assert.ok(follow(p, trail, 0.045, 1 / 60))
      const rise = footing(p) - y
      if (Math.abs(rise) > 0.025) {
        assert.ok(Math.abs(rise) <= 0.156)
        assert.equal(Math.sign(rise), line === ascent ? 1 : -1)
        changes++
      }
      if (p.seligLevel != null && ascent.slice(1).some((q) => dist(p, q) < 0.14))
        assert.ok(Math.abs(footing(p) - levels[p.seligLevel]) < 1e-6)
      if (trail.length && p.seligLevel != null) assert.ok(!westCamera(p.x, footing(p) + 1.62, p.z, 0.13))
    }
    assert.equal(changes, 41)
    assert.ok(limit > 0 && dist(p, line.at(-1)) < 0.001)
  }
  assert.equal(p.seligLevel, null)
  assert.ok(!blocked(p.x, p.z))
})

test('Auto-walk descends each return before joining the flat route graph, including from a partial flight', () => {
  const route = navigatorTo(sites[0])
  const p = { ...ascent[0] }
  for (const q of ascent.slice(1)) {
    for (const target of [{ x: (p.x + q.x) / 2, z: (p.z + q.z) / 2 }, q]) {
      walk(p, target)
      assert.ok(dist(p, target) < 1e-6)
      for (const hz of [12, 60]) {
        const t = { ...p },
          trail = route(t).slice(1)
        let limit = 1600
        while (trail.length && limit-- > 0) assert.ok(follow(t, trail, 8.3 / hz, 1 / hz))
        assert.ok(limit > 0 && t.seligLevel == null && dist(t, sites[0]) < 0.01)
      }
    }
  }
})

test('Selig guards, overhead treads and closed doors constrain jumps and camera movement', () => {
  const p = { ...ascent[0] }
  walk(p, ascent[1])
  const eye = { x: p.x, y: footing(p) + 1.62, z: p.z }
  const out = cameraRay(seligAxis.a + Math.PI, 0)
  assert.ok(cameraDistance(eye, out, 4) > 1.8)
  const path = onFootRay(eye, [out.x * Math.cos(0.55), -Math.sin(0.55), out.z * Math.cos(0.55)])
  assert.ok(path && !path.site && !blocked(path.x, path.z))
  assert.equal(onFootRay(eye, [0, 1, 0])?.site, sites[2])
  walk(p, point(-19.6, 0.82))
  const y = footing(p)
  p.vy = 5.95
  let peak = 0
  for (let i = 0; i < 90; i++) {
    walk(p, point(-19.6, -0.82))
    gravity(p, 1 / 90)
    assert.ok(Math.abs(footing(p) - y) < 1e-6)
    assert.ok(footing(p) + p.jump + headroom <= westCeiling(p) + 1e-6)
    peak = Math.max(peak, p.jump)
  }
  assert.ok(peak > 0.3 && peak < 0.99 && p.jump === 0)
  for (const q of ascent.slice(2)) walk(p, q)
  walk(p, point(-13, 0))
  assert.ok(footing(p) > 6.47 && dist(p, point(-16.96, 0)) > 0.5)
  walk(p, point(outer, 0.82))
  assert.ok(footing(p) > 6.47 && dist(p, point(outer, 0.82)) > 3.5)
})

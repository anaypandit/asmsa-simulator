import test from 'node:test'
import assert from 'node:assert/strict'
import { roofCuts } from '../src/roof-edges.js'
import { frame, roofs } from '../src/construction.js'
import { facets } from '../src/roofs.js'
import { world, seligAxis, projections } from '../src/layout.js'
import { bank, roadside, wallFaces, avenueReturn } from '../src/pine-walls.js'
import { seligSteps, officeWalk } from '../src/landings.js'
import { sideFlight, shortFlight, split } from '../src/pine-landing.js'
import { surface, blocked, move } from '../src/campus.js'
import { ceiling, headroom, gravity } from '../src/walk.js'
import { cameraDistance, cameraRay } from '../src/camera.js'

test('Every roof panel can be rendered with a valid material and non-degenerate faces', () => {
  let faces = 0,
    slopes = 0
  function point(p) {
    assert.equal(p.length, 3)
    assert.ok(p.every(Number.isFinite))
  }
  function shade(c) {
    assert.match(c, /^#[0-9a-f]{6}$/i)
  }
  roofs({
    flush() {},
    poly(ps, c) {
      shade(c)
      ps.forEach(point)
      faces++
      // Area of a polygon in 3D, including vertical fascia.
      const normal = [0, 0, 0]
      for (let i = 0; i < ps.length; i++) {
        const a = ps[i],
          b = ps[(i + 1) % ps.length]
        for (let k = 0; k < 3; k++)
          normal[k] += (a[(k + 1) % 3] - b[(k + 1) % 3]) * (a[(k + 2) % 3] + b[(k + 2) % 3])
      }
      assert.ok(Math.hypot(...normal) > 1e-6, JSON.stringify(ps))
      // A double-sided face is visible either way, but the GPU's
      // shadow receiver uses the original direction of its normal.
      if (Math.abs(normal[1]) > 1e-7) {
        assert.equal(normal[1] > 0, slopes % 2 === 0, JSON.stringify(ps))
        slopes++
      }
    },
    beam(a, b, w, c) {
      point(a)
      point(b)
      shade(c)
      assert.ok(w > 0 && Number.isFinite(w))
    },
  })
  assert.ok(faces >= 5 * facets.length)
  assert.equal(slopes, facets.filter((f) => f.finish !== 'grating').length * 2)
})

test('A sloped wall faces away from its own center, including split spans', () => {
  let n = 0
  const art = {
    poly([[x, y, z], [a, b, c], [u, v, w]]) {
      const nx = (b - y) * (w - z) - (c - z) * (v - y)
      const nz = (a - x) * (v - y) - (b - y) * (u - x)
      assert.ok(x * nx + z * nz > 0)
      n++
    },
  }
  frame(art).shed(-4, 4, -2, 2, 206, (u, v) => 210 + Math.abs(u) * 0.3 + 0.06 * v, '#dfdfdf')
  assert.equal(n, 18)
})

test('Only the projecting section of a coplanar roof cut has fascia', () => {
  const sheet = (a, b, c, d, y = 8) => ({
    group: 'test',
    finish: 'metal',
    vertices: [
      [a, y, c],
      [b, y, c],
      [b, y, d],
      [a, y, d],
    ],
  })
  const base = sheet(0, 12, 0, 4)
  const edge = roofCuts([base, sheet(0, 3, 4, 5), sheet(6, 9, 4, 5), sheet(3, 6, 4, 5, 9)])
  assert.deepEqual(edge(base, [0, 2, 4], [12, 2, 4], 6), [
    [
      [3, 2, 4],
      [6, 2, 4],
    ],
    [
      [9, 2, 4],
      [12, 2, 4],
    ],
  ])
  assert.deepEqual(edge(base, [12, 2, 4], [0, 2, 4], 6), [
    [
      [12, 2, 4],
      [9, 2, 4],
    ],
    [
      [6, 2, 4],
      [3, 2, 4],
    ],
  ])
})

const entry = (u, v) => world(seligAxis, u, v)
test('Both sides of the recessed Selig entrance are solid and six risers are passable in either direction', () => {
  assert.equal(seligSteps.length, 7)
  for (const [from, to, y] of seligSteps) {
    const v = (from + to) / 2
    for (const u of [15.35, 15.77, 16.22]) {
      const p = entry(u, v)
      assert.equal(surface(...p), y)
      assert.equal(blocked(...p, 0.6), false)
    }
    for (const u of [14.304, 17.227]) assert.ok(blocked(...entry(u, v)))
  }
  for (const [start, end] of [
    [10.1, 5.8],
    [5.8, 10.1],
  ]) {
    const [x, z] = entry(15.77, start),
      [tx, tz] = entry(15.77, end)
    const p = { x, z }
    move(p, tx - x, tz - z)
    assert.ok(Math.hypot(p.x - tx, p.z - tz) < 1e-7)
  }
})
test('The avatar fits beneath every reachable canopy, including the edge over the recessed steps', () => {
  for (const b of projections)
    for (let i = -b.w / 2 - 0.324; i <= b.w / 2 + 0.325; i += 0.062) {
      for (let j = -b.d / 2 - 0.324; j <= b.d / 2 + 0.325; j += 0.061) {
        const [x, z] = world(b, i, j)
        if (!blocked(x, z)) assert.ok(surface(x, z) + headroom <= ceiling(x, z), b.kind + ' at ' + [x, z])
      }
    }
})
test('Jumps follow a world-space arc over the steps, stay below the soffit and land at different frame rates', () => {
  for (const hz of [12, 30, 60, 120]) {
    const [x, z] = entry(15.77, 9.44),
      p = { x, z, vy: 5.95, jump: 0 }
    let peak = 0,
      clipped = false
    for (let i = 1; i <= hz; i++) {
      const [tx, tz] = entry(15.77, Math.max(6, 9.44 - (6 * i) / hz))
      const old = [p.x, p.z]
      move(p, tx - p.x, tz - p.z)
      gravity(p, 1 / hz, ...old)
      const foot = surface(p.x, p.z) + p.jump
      assert.ok(foot + headroom <= ceiling(p.x, p.z) + 1e-6)
      if (i / hz <= 0.25)
        assert.ok(Math.abs(foot - surface(x, z) - ((5.95 - (8 * i) / hz) * i) / hz) < 1e-7)
      if (ceiling(p.x, p.z) < Infinity && p.jump > 0) clipped = true
      peak = Math.max(peak, foot)
    }
    assert.ok(peak > 1.32 && clipped)
    assert.equal(p.jump, 0)
    assert.equal(p.vy, 0)
  }
})

test('Pine Street walls follow the measured bends and prevent shortcuts across drops', () => {
  const [inner, outer, lower] = wallFaces
  assert.equal(inner.length, bank.length)
  assert.equal(outer.length, roadside.length)
  assert.equal(lower.length, avenueReturn.length)
  for (const path of wallFaces) {
    for (let i = 1; i < path.length; i++) {
      const [x, z, hi, lo] = path[i],
        [a, b] = path[i - 1]
      assert.ok(hi > lo + 0.31)
      for (let f = 0; f < 1; f += 0.044) assert.ok(blocked(a + (x - a) * f, b + (z - b) * f))
    }
  }
})
test('The street-level steps of the administration building can be climbed from both approaches', () => {
  for (const [left, right, start, end, h] of officeWalk) {
    const x = (left + right) * 0.5,
      z = (start + end) * 0.5
    // The narrow landing return abuts the plinth.
    assert.equal(blocked(x, z), left === 5.051)
    assert.equal(surface(x, z), h)
  }
  for (const [a, b, start, h] of [...sideFlight, ...shortFlight]) {
    const x = (a + b) / 2,
      z = split + (start === split ? 0.764 : -0.719)
    assert.ok(blocked(x, split))
    assert.ok(!blocked(x, z))
    assert.equal(surface(x, z), h - 206)
  }
  for (const [x, z, tx, tz] of [
    [0.91, 50.865, 0.91, 46.666],
    [10.45, 46.61, 2.003, 46.61],
    [2.003, 48.1, 10.45, 48.1],
    [3.02, 46.65, 3.02, 50.843],
  ]) {
    const p = { x, z }
    move(p, tx - x, tz - z)
    assert.ok(Math.hypot(p.x - tx, p.z - tz) < 1e-6)
  }
  // Each lane of the side flight can carry the follow camera uphill
  // and downhill without a brick pier or the center rail forcing a zoom.
  for (const z of [46.59, 48.11]) {
    for (const x of [7.69, 8.24, 8.61]) {
      const pivot = { x, z, y: surface(x, z) + 1.27 }
      for (const yaw of [-Math.PI / 2, Math.PI / 2])
        assert.equal(cameraDistance(pivot, cameraRay(yaw, 0.095), 5.2), 5.2)
    }
  }
  assert.ok(blocked(7.147, 50.084))
})

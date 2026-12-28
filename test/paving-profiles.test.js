import test from 'node:test'
import assert from 'node:assert/strict'
import { PerspectiveCamera, Vector3 } from 'three'
import { bayLightHousings } from '../src/cic-plaza.js'
import { setViewpoint, viewpoints } from '../src/viewpoints.js'
import { blocked, surface } from '../src/campus.js'
import { paths, pavingPaths } from '../src/grounds.js'
import { clear, navigatorTo } from '../src/route.js'
import { follow } from '../src/walk.js'
import { pineSidewalk, pineLip } from '../src/pine-entry.js'
import { pad, pastCurb, warningV, yellowRuns } from '../src/cic-curb.js'
import { cicAxis, local, world } from '../src/layout.js'
import { walkDistance } from '../src/walk-edges.js'

const point = ([x, z]) => ({ x, z })

test('Sidewalks stay level across the clear width where they meet the landings', () => {
  for (const [id, limit] of [
    [8, 0.017],
    [15, 0.025],
    [19, 0.042],
    [51, 0.049],
  ]) {
    let count = 0
    const line = pavingPaths[id]
    for (let i = 1; i < line.length; i++) {
      const [a, b] = line[i - 1],
        [c, d] = line[i]
      const span = Math.hypot(c - a, d - b)
      const n = Math.ceil(span / 0.14)
      for (let j = 0; j < n; j++) {
        const t = (j + 0.5) / n,
          x = a + (c - a) * t,
          z = b + (d - b) * t
        if (id === 15 && (x < 95 || x > 103)) continue
        const w = line.width * 0.395
        const L = [x - (w * (d - b)) / span, z + (w * (c - a)) / span]
        const R = [x + (w * (d - b)) / span, z - (w * (c - a)) / span]
        if (blocked(...L) || blocked(...R)) continue
        const tilt = Math.abs(surface(...L) - surface(...R)) / (2 * w)
        assert.ok(tilt < limit, [id, x, z, tilt].join(', '))
        count++
      }
    }
    assert.ok(count > 29)
    for (let i = 1; i < paths[id].length; i++)
      assert.ok(clear(point(paths[id][i - 1]), point(paths[id][i]), 0.6))
  }
})

test('The Pine sidewalk edge stays straight as walkers go around the rail', () => {
  for (let x = 57.5; x < 131.5; x += 0.247)
    assert.ok(Math.abs(walkDistance(...pineLip(x)) + 0.018) < 0.0001)
  for (const [x, z] of pavingPaths[15]) {
    if (x >= 55.8 && x <= 131.79) assert.ok(Math.abs(z - pineSidewalk(x)[1]) < 0.001)
  }
  assert.ok(paths[15].some(([x, z]) => x > 97 && x < 99 && z < pineSidewalk(x)[1] - 0.2))
})

test('The tactile panel faces an uninterrupted curb cut at the CIC', () => {
  const ends = [yellowRuns[0].at(-1), yellowRuns[1][0]].map((p) => local(cicAxis, ...p))
  const [u, v] = local(cicAxis, pad[0], pad[1])
  for (const [i, [a, b]] of ends.entries()) {
    assert.ok((i ? b - v : v - b) > pad[3] / 2)
    assert.ok(a - u > pad[4] / 2)
  }
  for (let s = -0.75; s < 0.75; s += 0.1) {
    const h = (t) => surface(...world(cicAxis, ends[0][0] + t, warningV + s))
    // Test the actual lip, independent of the approach and gutter pitches.
    assert.ok(Math.abs(h(0.005) - h(-0.005)) < 0.001)
    assert.ok(Math.abs(h(0.1) - h(-0.1)) < 0.017)
    assert.ok(h(-0.85) > h(0.1))
  }
})

test('The route along Whittington stays on the high side of the painted curb', () => {
  const a = point(paths[19][4]),
    b = point(paths[19].at(-2))
  for (const [start, end] of [
    [a, b],
    [b, a],
  ]) {
    const plan = navigatorTo(end)
    for (const fps of [12, 60]) {
      const p = { ...start, yaw: 0, face: 0 },
        trail = plan(p).slice(1)
      for (let k = 0; k < fps * 20 && trail.length; k++) {
        follow(p, trail, 3.5 / fps, 1 / fps)
        assert.ok(!pastCurb(p.x, p.z))
      }
      assert.ok(Math.hypot(p.x - end.x, p.z - end.z) < 0.01)
    }
  }
})

test('Both rows of three lights face into the stepped garden as in the ASMSA dusk view', () => {
  const shot = viewpoints.find((v) => v.code === 'cic')
  const camera = new PerspectiveCamera()
  setViewpoint(camera, shot)
  camera.updateMatrixWorld()
  // Approximate bright centers in IMG_2869, expressed on its 2436 px frame.
  const expected = [
    [1870, 1163],
    [1857, 1187],
    [1840, 1218],
    [1595, 1158],
    [1562, 1180],
    [1525, 1203],
  ]
  const width = 2436,
    height = (width * shot.lens[1]) / shot.lens[0]
  assert.equal(bayLightHousings.length, expected.length)
  for (const [i, { lamp }] of bayLightHousings.entries()) {
    const p = new Vector3(...lamp).project(camera)
    const [x, y] = expected[i]
    assert.ok(Math.hypot(((p.x + 1) * width) / 2 - x, ((1 - p.y) * height) / 2 - y) < 21)
  }
})

import test from 'node:test'
import assert from 'node:assert/strict'
import { DataUtils, Mesh, Raycaster, Vector3 } from 'three'
import { halfWidth, halfDepth, datum } from '../src/elevation.js'
import { pavingPaths as paths, courtTables, tablePads } from '../src/grounds.js'
import { world, seligAxis, legacyAxis, origin, cicAxis } from '../src/layout.js'
import {
  surface,
  terrainBed,
  seligReturns,
  seligEdgeHeight,
  officeWalk,
  courtRadii,
  courtHeights,
  courtRun,
} from '../src/landings.js'
import { shortFlight, sideFlight, split, stairReturn } from '../src/pine-landing.js'
import { northAxis, northTreads } from '../src/path-stairs.js'
import { gardenRuns } from '../src/garden-stair.js'
import { entranceV, halfFlight, steps, stairLandings } from '../src/frontage.js'
import { shops, shopAxis } from '../src/shops.js'
import { patch } from '../src/relief.js'
import { plantingBank } from '../src/paving.js'
import { curbSections } from '../src/cic-curb.js'
import { reveal, walkDistance } from '../src/walk-edges.js'
import { jointField, slabJoints } from '../src/joints.js'
import { cedarSidewalk } from '../src/cedar-lots.js'
import { studentCurbs } from '../src/parking.js'

function terrain(tolerance) {
  const cache = new Map()
  const ray = new Raycaster(new Vector3(0, 35, 0), new Vector3(0, -1, 0))
  return (x, z) => {
    const a = Math.floor((x + halfWidth) / 32) * 32 - halfWidth
    const b = Math.floor((z + halfDepth) / 32) * 32 - halfDepth
    const key = a + 1024 * b
    if (!cache.has(key)) cache.set(key, new Mesh(patch(a, b, terrainBed, tolerance)))
    ray.ray.origin.set(x, 35, z)
    return ray.intersectObject(cache.get(key))[0]?.point.y
  }
}

test('The visible slab and walker share the same small step at both shoulders', () => {
  for (const tolerance of [0.024, 0.06]) {
    const height = terrain(tolerance)
    for (const [id, i] of [
      [3, 1],
      [11, 12],
      [38, 4],
      [4, 1],
      [5, 2],
      [24, 2],
      [13, 1],
      [13, 14],
    ]) {
      const line = paths[id],
        [x, z] = line[i],
        [u, v] = line[i + 1]
      const len = Math.hypot(u - x, v - z)
      for (const side of [-1, 1]) {
        const at = (offset) => {
          const a = (side * (line.width / 2 + offset)) / len
          return [(x + u) / 2 - a * (v - z), (z + v) / 2 + a * (u - x)]
        }
        assert.ok(Math.abs(walkDistance(...at(0))) < 0.001)
        const slab = at(-0.026),
          turf = at(0.026)
        const high = height(...slab),
          low = height(...turf)
        assert.ok(Math.abs(high - low - reveal) < 0.003)
        assert.ok(Math.abs(high - surface(...slab)) < 0.003)
        assert.ok(Math.abs(low - surface(...turf)) < 0.003)
      }
    }
  }
})

test('Sidewalks, corners and the shared terrain seam close without T-junctions', () => {
  checkSeam(-16, -16)
  checkSeam(112, 48)
})
function checkSeam(x0, z0) {
  // Merge positions only. The same physical edge has separate lighting
  // normals for its upper surface, vertical return and surrounding turf.
  for (const tolerance of [0.024, 0.06]) {
    const vertices = new Map(),
      points = [],
      open = new Set()
    const stride = 1e6
    for (const x of [x0, x0 + 32]) {
      const mesh = patch(x, z0, terrainBed, tolerance)
      const pos = mesh.getAttribute('position')
      const ids = Array.from({ length: pos.count }, (_, i) => {
        const p = [pos.getX(i), pos.getY(i), pos.getZ(i)],
          key = p.join(',')
        if (!vertices.has(key)) {
          vertices.set(key, points.length)
          points.push(p)
        }
        return vertices.get(key)
      })
      const index = mesh.index.array
      for (let i = 0; i < index.length; i += 3)
        for (let j = 0; j < 3; j++) {
          const a = ids[index[i + j]],
            b = ids[index[i + ((j + 1) % 3)]]
          assert.notEqual(a, b)
          if (!open.delete(b * stride + a)) {
            assert.ok(!open.has(a * stride + b))
            open.add(a * stride + b)
          }
        }
    }
    for (const k of open) {
      const [x, , z] = points[Math.floor(k / stride)],
        [u, , v] = points[k % stride]
      assert.ok(
        (x === u && (x === x0 || x === x0 + 64)) || (z === v && (z === z0 || z === z0 + 32)),
        'Open edge at ' + [x, z, u, v],
      )
    }
  }
}

test('The Whittington gutter meets both sides of the painted curb at both mesh resolutions', () => {
  for (const tolerance of [0.024, 0.06]) {
    const height = terrain(tolerance)
    for (let i = 1; i < curbSections.length; i++) {
      const [v0, u0] = curbSections[i - 1],
        [v1, u1] = curbSections[i]
      for (let j = 0; j < 10; j++)
        for (const side of [-0.081, 0.081]) {
          const [x, z] = world(cicAxis, u0 + ((u1 - u0) * j) / 10 + side, v0 + ((v1 - v0) * j) / 10)
          assert.ok(Math.abs(height(x, z) - surface(x, z)) < 0.02, 'Gutter at ' + [x, z])
        }
    }
  }
})

test('Pine Street bank walk follows the hill with a level cross section', () => {
  const line = paths[13]
  for (let i = 1; i < line.length; i++) {
    const [x, z] = line[i - 1],
      [u, v] = line[i],
      len = Math.hypot(u - x, v - z)
    const c = (u - x) / len,
      s = (v - z) / len
    for (let d = 0.1; d < len; d += 0.2) {
      const sample = (a, b) => surface(x + c * (d + a) - s * b, z + s * (d + a) + c * b)
      const w = 0.41 * line.width
      assert.ok(Math.abs(sample(0, w) - sample(0, -w)) / (2 * w) < 0.012)
      assert.ok(Math.abs(sample(0.2, 0) - sample(-0.2, 0)) / 0.4 < 0.08)
      assert.ok(Math.abs(sample(0, 0) - (sample(0, w) + sample(0, -w)) * 0.5) < 0.003)
    }
  }
})

test('The residence ramp meets the lot without a curb or a false first step', () => {
  for (const line of studentCurbs)
    for (const [x, z] of line)
      if (x > -39 && x < -28 && z > -33 && z < -29) assert.ok(walkDistance(x, z) > 0.075)
  for (const tolerance of [0.024, 0.06]) {
    const height = terrain(tolerance)
    for (let z = -31.83; z < -30.14; z += 0.083) {
      const p = [-29.601, z]
      assert.ok(walkDistance(...p) < 0)
      assert.ok(Math.abs(surface(...p) - surface(-29.51, z)) < 0.002)
      assert.ok(Math.abs(height(...p) - surface(-29.51, z)) < 0.012)
    }
    for (let z = -27.91; z < -25.47; z += 0.09) {
      const p = [-33.119, z]
      const riser = surface(-33.01, z) - height(...p)
      assert.ok(walkDistance(...p) < 0)
      assert.ok(riser > 0.15 && riser < 0.17)
    }
  }
})

test('The whole tread clears the terrain, including the corners at the retaining walls', () => {
  for (const tolerance of [0.024, 0.06]) {
    const height = terrain(tolerance)
    function check(axis, left, right, start, end, y0, y1 = y0) {
      for (const t of [0.015, 0.5, 0.985])
        for (const f of [0.015, 0.5, 0.985]) {
          const p = world(axis, left + t * (right - left), start + f * (end - start))
          const y = y0 + t * (y1 - y0)
          assert.ok(Math.abs(surface(...p) - y) < 0.0001)
          assert.ok(height(...p) < y - 0.001, 'Floor showing through tread at ' + p)
        }
    }
    for (const step of officeWalk) check(origin, ...step)
    for (const [a, b, start, h] of [...sideFlight, ...shortFlight]) {
      for (const t of [0.015, 0.25, 0.5, 0.75, 0.985]) {
        const x = a + (b - a) * t,
          end = start === split ? stairReturn(x) : split
        check(origin, x, x, start, end, h - 206)
      }
    }
    for (const s of [-1, 1])
      for (const [i, r] of courtRadii.entries()) {
        const r0 = courtRadii[i + 1] ?? 7.74
        check(origin, -courtRun * (i + 1), 0, s * r0, s * r, courtHeights[i])
      }
    for (const run of gardenRuns)
      for (const [a, b, y] of run.treads) check(run, -run.half, run.half, a, b, y)
    for (const [a, b, h] of northTreads) check(northAxis, a, b, -0.964, 0.964, h)
    for (const { x0, x1, y, y0, y1 } of [...steps, ...stairLandings])
      check(legacyAxis, x0, x1, entranceV - halfFlight, entranceV + halfFlight, y ?? y0, y1)
  }
})

test('High shoulders and the foot of the front steps support the walker across the terrain cuts', () => {
  const shoulders = plantingBank()
  const ray = new Raycaster(new Vector3(), new Vector3(0, -1, 0))
  for (const tolerance of [0.024, 0.06]) {
    const height = terrain(tolerance)
    for (const [x, z] of [
      [105.578, 33.663], // Pine entrance wall
      [56.358, 4.568], // Selig service wall and lower apron
      [56.933, 9.053],
      [51.643, 0.428],
      [-85.207, -24.757], // both residence wings
      [-86.472, 17.218],
      [-2.982, 45.393], // Administration
      [3.113, 50.108],
      [8.38, 46.71], // Upper apron, retaining wall and lower landing
      [11.76, 46.84],
      [13.49, 45.65],
      [9.224, 48.189],
      [9.523, 49.773],
      [10.435, 49.914],
    ]) {
      ray.ray.origin.set(x, 35, z)
      const visible = Math.max(height(x, z), ray.intersectObject(shoulders)[0]?.point.y ?? -Infinity)
      assert.ok(
        Math.abs(visible - surface(x, z)) < 0.068,
        'Unsupported at ' + [x, z, visible - surface(x, z)],
      )
    }
  }
})

test('The lower court joins at a T and a diagonal with two distinct lawn corners', () => {
  // Control points are on opposite sides of observed edges in the city
  // aerial and the laser scan. Do not derive them from the model here.
  for (const p of [
    [1.86, -31.57],
    [5.81, -29.16],
    [7.4, -28.62],
    [45.84, 0.06],
    [46.1, 5.47],
    [42.77, 16.95],
    [34.07, 19.37],
    [37.11, 18.92],
    [39.3, 20.2],
    [42.145, 19.91],
  ])
    assert.ok(walkDistance(...p) < -0.12, 'missing or cut paving at ' + p)
  for (const p of [
    [1.12, -30.63],
    [1.47, -30.35],
    [28.99, 14.18],
    [38.45, 16.69],
    [44, 17.89],
    [47, 0],
  ]) {
    assert.ok(walkDistance(...p) > 0.19, 'unexpected concrete at ' + p)
  }
  assert.equal(courtTables.length, 6)
})

test('The Selig caps clear the soil, table pads are level and upper garage ramps meet all six doors', () => {
  for (const [i, [x, z]] of courtTables.entries()) {
    for (const [u, v] of tablePads[i]) {
      const p = [0.95 * u + 0.05 * x, 0.95 * v + 0.05 * z]
      assert.ok(walkDistance(...p) < 0)
      assert.ok(Math.abs(surface(...p) - surface(x, z)) < 0.001)
    }
  }
  for (const tolerance of [0.024, 0.06]) {
    const height = terrain(tolerance)
    for (const strip of seligReturns) {
      const [l, r, a, b] = strip
      for (const u of [l + 0.02, (l + r) * 0.5, r - 0.02])
        for (const v of [a + 0.02, (a + b) * 0.5, b - 0.02]) {
          const point = world(seligAxis, u, v)
          const y = seligEdgeHeight(strip, v)
          assert.ok(height(...point) < y - 0.007)
          assert.ok(surface(...point) >= y - 1e-12)
        }
    }
    for (const shop of shops)
      for (const u of shop.doors)
        for (const offset of [-1, 0, 1]) {
          const point = world(shopAxis, u + offset, shop.front - 0.1)
          assert.ok(Math.abs(height(...point) + datum - shop.floor) < 0.033)
          assert.ok(Math.abs(surface(...point) + datum - shop.floor) < 0.02)
        }
  }
})

test('The near-field joint texture preserves the location and direction of every cut', () => {
  const cedar = Object.assign(cedarSidewalk.slice(), { width: 1.441 })
  const cuts = [...slabJoints(paths), ...slabJoints([cedar])]
  const { data, width, height } = jointField(cuts).image
  for (const cut of cuts) {
    const i = Math.floor((cut.x + 112) * 2),
      j = Math.floor((cut.z + 96) * 2)
    assert.ok(i >= 0 && j >= 0 && i < width && j < height)
    const k = 4 * (i + j * width)
    const [x, z, c, s] = Array.from(data.subarray(k, k + 4), DataUtils.fromHalfFloat)
    assert.ok(Math.hypot(x + (i + 0.5) / 2 - 112 - cut.x, z + (j + 0.5) / 2 - 96 - cut.z) < 0.001)
    assert.ok(
      Math.hypot(2 * c - cut.width * Math.cos(cut.angle), 2 * s + cut.width * Math.sin(cut.angle)) < 0.003,
    )
  }
})

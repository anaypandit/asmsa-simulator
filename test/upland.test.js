import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { ground, hillGround, hillLeft, hillTop, halfWidth, datum } from '../src/elevation.js'
import { blocked, surface, sites, dist, trees, cars, move, local } from '../src/campus.js'
import { navigatorTo } from '../src/route.js'
import {
  glassRoof,
  greenhouse,
  upperRoutes,
  replacesRoof,
  meadowClearance,
  driveExit,
  nearLine,
} from '../src/upland.js'
import { outlines } from '../src/skyline-data.js'
import { westRows } from '../src/parking.js'
import { areaAt } from '../src/places.js'
import { combinedScan } from '../src/scan.js'
import { returnAt, spanBetween } from '../src/ranging.js'

test('Half-metre DEM sheets agree along the entire uphill seam and the stockpiles stay separate', () => {
  assert.equal(hillTop, -80)
  assert.equal(hillLeft, -432)
  for (let z = hillTop; z <= -hillTop; z += 0.5) {
    assert.equal(ground(-halfWidth, z), hillGround(-halfWidth, z))
    assert.ok(Math.abs(surface(-208.0001, z) - surface(-207.9999, z)) < 0.001)
  }
  for (const [x, z, d] of [
    [-315.9, 10, 0.562],
    [-291, -7.5, 1.49],
    [-335, -11, 0],
    [-235, 10, 0],
  ]) {
    assert.ok(Math.abs(surface(x, z) - ground(x, z) - d) < 0.002)
  }
  assert.ok(Math.abs(surface(-335, -11) + datum - 224.44) < 0.001)
})

test('The gravel track, greenhouse and clearing are continuous from the upper lot', () => {
  assert.equal(outlines.filter((p) => replacesRoof(p[6])).length, 1)
  assert.ok(blocked(greenhouse.x, greenhouse.z))
  assert.equal(ground(sites[11].x, sites[11].z), surface(sites[11].x, sites[11].z))
  for (const line of upperRoutes)
    for (let i = 1; i < line.length; i++) {
      const [x, z] = line[i - 1],
        [a, b] = line[i]
      for (let j = 0; j <= 80; j++)
        assert.ok(!blocked(x + ((a - x) * j) / 80, z + ((b - z) * j) / 80, 0.67))
    }
  const goals = [
    [-335, -11, 'Hilltop clearing'],
    [-235, 10, 'Gravel road'],
    [-229, 42, 'Greenhouse'],
  ]
  for (const [x, z, name] of goals) {
    assert.ok(meadowClearance(x, z) > 1)
    assert.ok(areaAt(x, z).startsWith(name))
    const goal = { x, z }
    const p = { ...sites[5] }
    const line = navigatorTo(goal)(p)
    for (const q of line.slice(1)) {
      move(p, q.x - p.x, q.z - p.z)
      assert.ok(dist(p, q) < 0.001)
    }
    assert.ok(dist(p, goal) < 0.001)
  }
})

test('Upper row stripes follow distinct pitches and keep trunks off the parking surface', () => {
  let total = 0
  for (const [x, z, count, a, pitch, depth] of westRows) {
    const inBay = (u, v, r) => {
      const [s, t] = local({ x, z, a }, u, v)
      return Math.abs(s) < (count * pitch) / 2 + r && Math.abs(t) < depth / 2 + r
    }
    for (const [u, v] of trees) assert.ok(!inBay(u, v, 0.29))
    total += cars.filter((c) => inBay(c.x, c.z, 0)).length
  }
  assert.equal(total, 14)
  for (const [x, z] of trees) assert.ok(!nearLine(driveExit, x, z, 3.21))
})

test('The translucent greenhouse profile fits the visible sample on both slopes', () => {
  const both = combinedScan(
    ...['scan', 'hill'].map((name) =>
      readFileSync(new URL('../src/' + name + '.bin', import.meta.url)).toString('base64'),
    ),
  )
  const delta = []
  for (let i = 733677; i < both.tones.length; i++) {
    const p = returnAt(both, i)
    if (p.x < -248 || p.x > -234 || p.y <= 16 || p.y >= 18.4) continue
    const [u, v] = local(greenhouse, p.x, p.z)
    if (Math.abs(u) < 5.805 && Math.abs(v) < 2.535) delta.push(Math.abs(p.y + datum - glassRoof(u, v)))
  }
  assert.equal(delta.length, 242)
  delta.sort((a, b) => a - b)
  assert.ok(delta[121] < 0.03 && delta[217] < 0.074)
  const a = returnAt(both, 843246),
    b = returnAt(both, 845030)
  assert.equal(spanBetween(a, b).direct.toFixed(1), '11.1')
})

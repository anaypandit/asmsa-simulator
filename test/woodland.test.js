import test from 'node:test'
import assert from 'node:assert/strict'
import { PerspectiveCamera, Vector3 } from 'three'
import { nearbyCover } from '../src/skyline.js'
import { groveCover } from '../src/understory.js'
import { forestCover, clusterMap } from '../src/woodland.js'
import { stemGeometry } from '../src/bark.js'
import { crownGeometry } from '../src/crowns.js'
import {
  driveExit,
  wheelTrack,
  gravelRoad,
  nearLine,
  upperRoutes,
  greenhouse,
  shelter,
} from '../src/upland.js'
import { inside } from '../src/layout.js'
import { valleyX, valleyZ } from '../src/elevation.js'
import { blocked } from '../src/campus.js'
import { viewpoints, setViewpoint } from '../src/viewpoints.js'

test('Low growth clears the drives, walking routes and greenhouse', () => {
  const brush = groveCover()
  assert.ok(brush.length > 350)
  for (const { x, z, h, r } of brush) {
    assert.ok(h > 0 && h <= 4.31 && r > 0 && r <= 1.27)
    if (h > 0.465) assert.ok(blocked(x, z, 0.3))
    for (const b of [shelter, greenhouse]) assert.ok(!inside(b, x, z, r))
    for (const line of upperRoutes) assert.ok(!nearLine(line, x, z, r + 0.6))
    assert.ok(!nearLine(driveExit, x, z, r + 2.77))
    assert.ok(!nearLine(wheelTrack, x, z, r + 1.35))
    assert.ok(!nearLine(gravelRoad, x, z, r + 2.12))
  }
})

test('Forest patches stay outside the near district and project onto the ridge above the clock', () => {
  const grid = forestCover()
  const count = grid.cols ** 2
  assert.equal(grid.heights.length, count)
  const camera = new PerspectiveCamera(60, 1, 0.071, 3300)
  setViewpoint(
    camera,
    viewpoints.find((v) => v.code === 'overlook'),
  )
  camera.updateMatrixWorld()
  const strip = [0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.55, 0.6, 0.65, 0.7, 0.75]
  // Normalized rows at the visible stations from check-treeline.py.
  const reference = [0.055, 0.048, 0.029, 0.03, 0.02, 0.004, 0.012, 0.024, 0.034, 0.046, 0.051]
  const crest = strip.map(() => 1)
  let n = 0
  const quadrants = [0, 0, 0, 0]
  const q = new Vector3()
  for (let i = 0; i < count; i++) {
    const patch = grid.read(i)
    if (!patch) continue
    const { x, z, top, h } = patch
    assert.ok(Math.abs(x) > valleyX || Math.abs(z) > valleyZ)
    assert.ok(Math.hypot(x, z) < grid.radius + grid.step)
    assert.ok(h > 0 && h <= 45 && Number.isFinite(top))
    n++
    quadrants[Number(x > 0) + 2 * Number(z > 0)]++
    q.set(x, top, z).project(camera)
    if (q.z <= 0 || q.z >= 1 || q.x < -1 || q.x > 1) continue
    const u = 0.5 * (1 + q.x),
      v = 0.5 * (1 - q.y)
    for (let k = 0; k < strip.length; k++)
      if (Math.abs(strip[k] - u) < 0.016) crest[k] = Math.min(v, crest[k])
  }
  assert.equal(n, 58132)
  assert.ok(quadrants.every((part) => part > 14000))
  // This compares the estimated patch tops, independent of the drawn
  // sprays, lighting or browser. Allow for the eight-metre footprint.
  for (let k = 0; k < crest.length; k++) assert.ok(Math.abs(crest[k] - reference[k]) < 0.026, [k, crest[k]])
})

test('The textured shafts close at their seam and the two foliage densities have full geometry', () => {
  const g = stemGeometry()
  for (const a of [g.attributes.normal, g.attributes.position])
    for (let i = 0; i < a.count; i += 10) {
      const p = new Vector3().fromBufferAttribute(a, i),
        q = new Vector3().fromBufferAttribute(a, i + 9)
      assert.ok(p.distanceTo(q) < 1e-5)
    }
  for (const low of [true, false]) {
    const leaves = crownGeometry(low)
    leaves.computeBoundingSphere()
    assert.ok(leaves.boundingSphere.radius > 0 && leaves.boundingSphere.radius < 2)
    assert.equal(leaves.index.count, 6 * (low ? 9 : 14))
    for (const attr of Object.values(leaves.attributes)) {
      assert.equal(attr.count, leaves.attributes.position.count)
      assert.ok(attr.array.every(Number.isFinite))
    }
  }
  const { data, width, height } = clusterMap().image
  for (let q = 0; q < 4; q++) {
    let opaque = 0
    for (let y = 0; y < height / 2; y++)
      for (let x = 0; x < width / 2; x++) {
        const i = x + ((q % 2) * width) / 2 + (y + ((q >> 1) * height) / 2) * width
        if (data[i * 4 + 3]) opaque++
      }
    assert.ok(opaque > width * height * 0.07 && opaque < width * height * 0.23)
  }
})

test('Valley canopy centres follow the supporting half-metre bins inside their four-metre cells', () => {
  const { read, source } = nearbyCover()
  let count = 0
  for (let i = 0; i < source.length; i++) {
    const p = read(i)
    if (!p) continue
    count++
    const { x, z, h } = p
    assert.equal((x + valleyX) % 0.5, 0.25)
    assert.equal((z + valleyZ) % 0.5, 0.25)
    assert.equal(Math.floor((z + valleyZ) / 4) * (valleyX / 2) + Math.floor((x + valleyX) / 4), i)
    assert.ok(Math.abs(x) > 204 || Math.abs(z) > 140)
    assert.ok(h >= 3.5 && h < 45 && Number.isInteger(h * 4))
  }
  assert.equal(count, 35431)
})

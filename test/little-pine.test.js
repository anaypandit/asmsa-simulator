import test from 'node:test'
import assert from 'node:assert/strict'
import { Vector3 } from 'three'
import { projects } from '../src/changes.js'
import {
  chargers,
  lights,
  lotGrade,
  lotPoint,
  lotSpaces,
  lotClearing,
  planFoot,
} from '../src/little-pine.js'
import { parkingGeometry } from '../src/parking-design.js'
import { sites, surface } from '../src/campus.js'
import { lens, framing, planExtent, project } from '../src/orbit.js'

const lp = projects.find((p) => p.code === 'little-pine')
const units = planFoot
const [outline] = lp.shapes

test('C100 layout, drive width and markings match the 33-bay concept', () => {
  const footprint =
    outline.reduce((s, p, i) => {
      const q = outline[(i + 1) % outline.length]
      return s + p.x * q.z - p.z * q.x
    }, 0) /
    2 /
    units ** 2
  assert.ok(Math.abs(footprint - 13254) < 1)
  const length = (p, q) => Math.hypot(p.x - q.x, p.z - q.z) / units
  assert.ok(Math.abs(length(outline[2], outline[3]) - 30) < 0.03)
  assert.ok(Math.abs(length(outline[4], outline[5]) - 110.5) < 0.05)
  assert.equal(lotSpaces.length, 33)
  assert.deepEqual(
    lotSpaces.map(([id]) => id).sort((a, b) => a - b),
    Array.from({ length: 33 }, (_, i) => i + 1),
  )
  for (const [id, x, z] of lotSpaces) {
    for (const [other, u, v] of lotSpaces) {
      if (other === id) continue
      assert.ok(Math.abs(x - u) >= 8.999 || Math.abs(z - v) >= 18)
    }
    const p = lotPoint(x, z)
    assert.ok(lotClearing(p.x, p.z))
  }
  assert.equal(chargers.length, 2)
  assert.equal(lights.length, 2)
  assert.equal(lp.walks.length, 9)
  assert.ok(lp.walks.slice(3).every((r) => Math.abs(length(r[1], r[2]) - 6) < 0.01))
  assert.ok(lp.walks[2].some((p) => p.x > -13 && p.z < 62))
})

test('C101 grade estimates preserve the fall toward the accessible bay without changing terrain', () => {
  for (const [u, v, h] of [
    [5, 6, 708],
    [100, 6, 704],
    [15.5, 62, 710],
    [91, 59, 708],
    [2.5, 111, 713],
    [104, 104, 713],
  ]) {
    assert.ok(Math.abs(lotGrade(u, v) - h) < 0.19, [u, v, h].join(','))
  }
  assert.ok(!sites.includes(lp))
  const heights = outline.map((q) => surface(q.x, q.z))
  const { position, color } = parkingGeometry().attributes
  assert.equal(position.count, color.count)
  for (let i = 0; i < position.count; i += 3) {
    const [a, b, c] = [0, 1, 2].map((j) => new Vector3().fromBufferAttribute(position, i + j))
    assert.ok(b.sub(a).cross(c.sub(a)).length() > 1e-6)
  }
  assert.deepEqual(
    outline.map((q) => surface(q.x, q.z)),
    heights,
  )
  assert.ok(Math.abs(heights[1] - outline[1].y) > 1)
})

test('Close view and full sidewalk plan leave room for the project card and zoom controls', () => {
  const pts = parkingGeometry().attributes.position
  for (const [w, h] of [
    [320, 568],
    [390, 844],
    [568, 320],
    [844, 390],
    [1280, 720],
    [1440, 900],
    [600, 720],
    [412, 915],
    [852, 520],
    [812, 375],
    [768, 1024],
    [1024, 768],
    [3840, 2160],
    [1280, 400],
    [540, 600],
    [850, 520],
    [1200, 510],
    [480, 560],
    [1024, 550],
    [650, 335],
  ]) {
    const check = (cam, q) => {
      const p = project(cam, q),
        x = p.x * w,
        y = p.y * h
      assert.ok(
        x > 10 &&
          x < w - (w <= 760 || h <= 500 ? 50 : 72) &&
          y > 60 &&
          y < h - (w <= 520 ? 182 : h <= 500 ? 108 : 159),
        w + ' × ' + h + ' · ' + x + ', ' + y,
      )
    }
    const close = lens(framing(lp, w / h, h), w / h)
    for (let i = 0; i < pts.count; i++) check(close, new Vector3().fromBufferAttribute(pts, i))
    const full = lens(planExtent(lp, w, h), w / h)
    for (const q of [...lp.shapes, ...lp.walks].flat()) check(full, q)
  }
})

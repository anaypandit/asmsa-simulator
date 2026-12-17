import test from 'node:test'
import assert from 'node:assert/strict'
import { designGeometry, sitePoint } from '../src/design.js'
import { projects } from '../src/changes.js'
import { framing, lens, project } from '../src/orbit.js'
import { datum } from '../src/elevation.js'
import { bounds, sites } from '../src/campus.js'
import { Vector3 } from 'three'

const wellness = projects.find((p) => p.code === 'wellness')
const feet = 3937 / 1200

test('Roof plan registration uses the civil frame, floor height and inch-to-foot drawing scale', () => {
  assert.deepEqual(
    projects.filter((p) => p.preview).map((p) => p.code),
    ['wellness', 'little-pine'],
  )
  assert.ok(!sites.includes(wellness))
  const approx = [
    [82.53, 0],
    [123.86, 0],
    [123.86, 20.41],
    [127.95, 20.41],
    [127.95, 82.4],
    [102.34, 94.16],
    [97.64, 84.01],
    [84.08, 90.15],
    [84.02, 102.79],
    [44.05, 102.79],
    [44.05, 90.98],
    [0, 90.68],
    [0, 78.84],
    [-5.58, 78.84],
    [-5.58, 60.36],
    [0, 60.36],
    [0, 49.26],
    [64.8, 49.25],
    [82.53, 40.92],
  ]
  for (const [i, p] of approx.entries()) {
    const { x, y, z } = sitePoint(p, 0, wellness.y)
    const [a, b] = wellness.outline[i]
    assert.ok(Math.hypot(x - a, z - b) < 0.11, 'C401 corner ' + i)
    assert.ok(Math.abs((y + datum) * feet - 721.75) < 1e-6)
  }
  const p = sitePoint([0, 0], 0, 0),
    q = sitePoint([32, 0], 0, 0)
  assert.ok(Math.abs(Math.hypot(q.x - p.x, q.z - p.z) * feet - 32) < 1e-8)
})

test('Isolated proposal mesh has finite faces, stepped parapets, sloping entrance and downhill landing', () => {
  const { position, color } = designGeometry(wellness.y).attributes
  assert.equal(position.count, color.count)
  const levels = new Set()
  for (let i = 0; i < position.count; i += 3) {
    const [a, b, c] = [0, 1, 2].map((k) => new Vector3().fromBufferAttribute(position, i + k))
    assert.ok(
      [a, b, c].every((p) => p.x > Math.max(bounds[0], -250.1) && p.x < -212.6 && p.z > -7 && p.z < 40.4),
    )
    for (const p of [a, b, c]) levels.add(Math.round((p.y - wellness.y) * feet * 100))
    assert.ok(b.sub(a).cross(c.sub(a)).length() > 1e-6)
  }
  for (const h of [-539, 1400, 1600, 1717, 1733, 1800, 2392, 2602]) assert.ok(levels.has(h), 'height ' + h)
  assert.ok(Math.max(...levels) < 2620)
})

test('Default orbit keeps the proposed entrance and roof between the controls and source card', () => {
  const { position } = designGeometry(wellness.y).attributes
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
  ]) {
    const l = lens(framing(wellness, w / h, h), w / h)
    for (let i = 0; i < position.count; i++) {
      const pt = project(l, new Vector3().fromBufferAttribute(position, i))
      const x = pt.x * w,
        y = pt.y * h
      assert.ok(
        x > 10 &&
          x < w - (w <= 760 || h <= 500 ? 50 : 72) &&
          y > 60 &&
          y < h - (w <= 520 ? 182 : h <= 500 ? 108 : 159),
        w + ' × ' + h + ' · ' + x + ', ' + y,
      )
    }
  }
})

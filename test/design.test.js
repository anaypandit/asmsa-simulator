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
    ['wellness', 'woodshop', 'little-pine'],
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

import { woodshopGeometry } from '../src/woodshop-design.js'
import { shopDesign } from '../src/woodshop.js'
import { local } from '../src/layout.js'
import { buildingById } from '../src/interior/catalog.js'
import { buildLevel } from '../src/interior/level.js'

test('The Woodshop illustration, civil plan and indoor openings use one frame', () => {
  const b = buildingById('woodshop')
  const s = projects.find((p) => p.code === b.id)
  const f = b.floors[0]
  assert.equal(b.axis, shopDesign.axis)
  assert.ok(Math.abs(f.base - datum - s.y) < 1e-5)
  for (const [x, z] of s.outline) {
    const [u, v] = local(b.axis, x, z)
    assert.ok(Math.abs(Math.abs(u) - shopDesign.halfWidth) < 0.094)
    assert.ok(Math.abs(Math.abs(v) - shopDesign.halfDepth) < 0.094)
  }
  const { model, nav } = buildLevel(f)
  const doors = model.openings.filter((o) => o.external)
  assert.equal(doors.length, 5)
  for (const { id, x, w, h } of [...shopDesign.bays, ...shopDesign.doors]) {
    const d = doors.find((o) => o.id === id)
    assert.ok(Math.abs(d.x - x) < 0.001 && Math.abs(d.z + shopDesign.halfDepth) < 0.001)
    assert.equal(d.w, w)
    assert.equal(d.h, h)
    assert.ok(nav.open(d.x, d.z + 0.57))
  }
  const win = model.windows.find((o) => o.room === 'planning')
  assert.ok(Math.abs(win.x - shopDesign.window.x) < 0.001)
  assert.equal(s.status, 'Opening unverified')
})
test('Shop appliances face clear aisles in the two rooms scheduled in Addendum 6', () => {
  const floor = buildingById('woodshop').floors[0]
  const { model, nav } = buildLevel(floor)
  const inches = (n) => n * 0.0254
  for (const [room, w, h, d] of [
    ['storage', 30, 50, 34],
    ['break', 30, 47.25, 27.875],
    ['break', 35.875, 69.625, 33.625],
  ]) {
    const items = model.obstacles.filter((o) => o.w === inches(w) && o.h === inches(h) && o.d === inches(d))
    assert.equal(items.length, 1)
    const item = items[0]
    assert.equal(item.room, room)
    const reach = item.d / 2 + 0.44
    const x = item.x + Math.sin(item.a) * reach,
      z = item.z + Math.cos(item.a) * reach
    assert.ok(nav.open(x, z, 0.25))
    assert.ok(nav.nearest({ x, z }, 0.24, true) >= 0)
  }
  const microwave = model.pieces.find(
    (o) => o.room === 'break' && o.w === inches(21.75) && o.h === inches(12.875),
  )
  assert.ok(microwave && Math.abs(microwave.y - microwave.h / 2 - 0.91) < 0.001)
})

test('The full Woodshop façade fits the preview on small and large screens', () => {
  const s = projects.find((p) => p.code === 'woodshop')
  const { position: p, color } = woodshopGeometry(s.y).attributes
  assert.ok(p.count > 3000 && p.count === color.count)
  assert.ok(p.array.every(Number.isFinite) && color.array.every(Number.isFinite))
  for (const [w, h] of [
    [320, 568],
    [390, 844],
    [844, 390],
    [1440, 900],
    [568, 320],
    [768, 1024],
    [1024, 768],
    [600, 720],
  ]) {
    const l = lens(framing(s, w / h, h), w / h)
    for (let i = 0; i < p.count; i++) {
      const point = new Vector3().fromBufferAttribute(p, i)
      if (point.y < s.y + 0.51) continue
      const t = project(l, point)
      const x = t.x * w,
        y = t.y * h
      assert.ok(
        x > 10 &&
          x < w - (w <= 760 || h <= 500 ? 50 : 68) &&
          y > 60 &&
          y < h - (w <= 520 ? 192 : h <= 500 ? 101 : 159),
        w + ' × ' + h + ' · ' + x + ', ' + y,
      )
    }
  }
})

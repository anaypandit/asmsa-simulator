import test from 'node:test'
import assert from 'node:assert/strict'
import { projects } from '../src/changes.js'
import { sites } from '../src/campus.js'
import { seeding, fieldOutline } from '../src/field.js'
import { hillSurface as ground } from '../src/elevation.js'
import { lens, project, framing, projectOutline } from '../src/orbit.js'

const field = projects.find((p) => p.code === 'field')

test('Charter Field uses the 2025 planting concept and follows the measured hillside', () => {
  assert.equal(field.concept, true)
  assert.ok(!sites.includes(field))
  assert.match(field.plan, /2033-Facilities-Plan-Booklet.pdf#page=17$/)
  assert.equal(field.shapes[0].length, fieldOutline.length)
  const area =
    seeding.reduce((sum, [x, z], i) => {
      const [u, v] = seeding[(i + 1) % seeding.length]
      return sum + (x * v - z * u) * 0.5
    }, 0) *
    (3937 / 1200) ** 2
  assert.ok(Math.abs(area - 118122) < 4)
  for (const [i, { x, y, z }] of fieldOutline.entries()) {
    const next = fieldOutline[(i + 1) % fieldOutline.length]
    assert.ok(Math.hypot(next.x - x, next.z - z) <= 1.901)
    assert.ok(x >= -394 && x <= -249 && z > -50 && z < 66)
    assert.ok(Math.abs(y - ground(x, z) - 0.16) < 1e-6)
  }
})

test('Clipping a close-up retains the visible edge of a campus outline', () => {
  const view = lens({ x: 0, y: 0, z: 0, yaw: 0, pitch: 0.27, d: 40 }, 1.4)
  const at = (distance, a, b) => {
    const [x, y, z] = view.f.map((f, i) => f * distance + view.r[i] * a + view.u[i] * b)
    return { x: view.x + x, y: view.y + y, z: view.z + z }
  }
  const part = projectOutline(view, [at(-3, -1, 2), at(-3, 1, 2), at(8, 1, -1), at(8, -1, -1)])
  assert.equal(part.length, 4)
  assert.ok(part.every((p) => p && p.depth >= 0.2))
  assert.equal(part.filter((p) => p.depth < 0.22).length, 2)
  assert.equal(projectOutline(view, [at(-1, 0, 0), at(-2, 1, 2), at(-3, 1, 0)]).length, 0)
  for (const s of projects) {
    const l = lens(framing(s, 1.6, 800), 1.6)
    for (const polygon of s.shapes)
      assert.deepEqual(
        projectOutline(l, polygon),
        polygon.map((p) => project(l, p)),
      )
  }
})

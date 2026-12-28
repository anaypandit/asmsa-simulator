import test from 'node:test'
import assert from 'node:assert/strict'
import { frame } from '../src/construction.js'
import { datum } from '../src/elevation.js'
import { avenueLimit } from '../src/junction.js'
import { local } from '../src/layout.js'
import { church, educationWing, educationWall } from '../src/presbyterian-wing.js'

function draw(section) {
  const boxes = [],
    rails = []
  const art = {
    fieldstone: 'stone',
    glass: 'glass',
    darkGlass: 'glass',
    shape(type, x, y, z, w, h, d, color, angle, material) {
      const [u, v] = local(church, x, z)
      boxes.push({ u, v, x, z, w, h, d, angle, material, low: y + datum - h / 2 })
    },
    beam(a, b, w) {
      rails.push({ a, b, w })
    },
    poly() {}, // Ground-level paving
  }
  const f = frame(art, church)
  const [, a, b, c, d] = section
  const base = Math.min(f.grade(a, c), f.grade(a, d), f.grade(b, c), f.grade(b, d)) - 1.4
  educationWall(art, f, section, base)
  return { boxes, rails }
}

test('Two rows of recessed windows face the CIC beside the sanctuary', () => {
  const section = educationWing[0]
  const { boxes } = draw(section)
  const panes = boxes.filter((p) => p.material === 'glass' && p.angle < 0)
  const lower = panes.filter((p) => p.low < 196)
  const upper = panes.filter((p) => p.low > 196)
  assert.equal(lower.length, 6)
  assert.equal(upper.length, 6)
  for (const p of panes) {
    assert.ok(p.w > 0.6 && p.w < 0.9)
    assert.ok(p.u - p.d / 2 - section[1] > 0.12)
    const stones = boxes.filter(
      (s) => s.material === 'stone' && s.low < p.low + 1 && s.low + s.h > p.low + 1,
    )
    assert.ok(stones.every((s) => s.u - s.w / 2 > p.u || Math.abs(s.v - p.v) > s.d / 2))
  }
  for (const [i, p] of lower.entries()) {
    assert.ok(Math.abs(upper[i].v - p.v) < 0.01)
    assert.ok(Math.abs(upper[i].low - p.low - 3.3) < 0.1)
  }
})

test('The church steps, walls and rails leave the Whittington sidewalk clear', () => {
  for (const section of educationWing) {
    const { boxes, rails } = draw(section)
    for (const { x, z, w, d, angle } of boxes) {
      for (const a of [-w / 2, w / 2])
        for (const b of [-d / 2, d / 2]) {
          const px = x + a * Math.cos(angle) + b * Math.sin(angle)
          const pz = z - a * Math.sin(angle) + b * Math.cos(angle)
          assert.ok(px > avenueLimit(pz))
        }
    }
    for (const { a, b, w } of rails) for (const [x, , z] of [a, b]) assert.ok(x - w / 2 > avenueLimit(z))
  }
})

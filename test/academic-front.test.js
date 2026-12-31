import test from 'node:test'
import assert from 'node:assert/strict'
import { academic } from '../src/academic.js'
import { academicPosts, academicRoof } from '../src/academic-corners.js'
import { academicAxis, local, world } from '../src/layout.js'
import { datum } from '../src/elevation.js'
import { blocked } from '../src/campus.js'

import { buildingById } from '../src/interior/catalog.js'
import { populate } from '../src/interior/level.js'

function glazing() {
  const panes = []
  academic({
    glass: 'glass',
    masonry: 'masonry',
    simple: 'plain',
    shape(type, x, y, z, width, height, depth, color, angle, material) {
      if (material !== 'glass') return
      const [u, v] = local(academicAxis, x, z)
      panes.push({ u, v, bottom: y + datum - height / 2, width, height, depth })
    },
    poly() {},
    register() {},
    flush() {},
  })
  return panes
}

test('The two offset classroom wings have distinct A001 slot centers and recessed glass', () => {
  const slots = glazing().filter((p) => p.height > 7)
  assert.equal(slots.length, 32)
  for (const [axis, wall, centers] of [
    ['v', 7.67, [1.853, 8.242, 9.663, 16.053, 17.473, 23.305]],
    ['v', -12.22, [2.918, 8.243, 9.663, 16.051, 17.473, 23.256]],
    ['u', 24.88, [-10.594, -4.22, -0.348, 6.07]],
    ['v', -7.25, [-21.02, -15.138, -13.819, -7.327, -6.008, -0.165]],
    ['v', 12.55, [-21.02, -15.138, -13.819, -7.327, -6.008, -0.165]],
    ['u', -22.59, [-5.755, 0.665, 4.537, 10.956]],
  ]) {
    const row = slots.filter((p) => Math.abs(p[axis] - wall) < 0.21)
    assert.equal(row.length, centers.length)
    for (const [i, pane] of row.entries()) {
      assert.ok(Math.abs(pane[axis === 'u' ? 'v' : 'u'] - centers[i]) < 0.001)
      assert.ok(Math.abs(Math.abs(pane[axis] - wall) - pane.depth / 2 - 0.175) < 0.001)
      assert.ok(pane.width >= 0.559 && pane.width < 0.565)
    }
  }
})

test('The vestibule stays at the exit, between two recessed lobby windows', () => {
  const windows = glazing().filter((p) => p.bottom < 196 && p.height < 4)
  const door = windows.find((p) => Math.abs(p.width - 2.24) < 0.001)
  assert.ok(Math.abs(door.u + 2.76) < 0.001)
  assert.ok(Math.abs(door.v - 12.55) < 0.04)
  assert.ok(Math.abs(door.bottom - 195.52) < 0.001)
  const returns = windows.filter((p) => Math.abs(p.v - 11.122) < 0.02)
  assert.equal(returns.length, 2)
  assert.ok(returns.some((p) => p.u < -4.45) && returns.some((p) => p.u > -1.08))
  const east = windows.find((p) => Math.abs(p.u - 1.15) < 0.05 && Math.abs(p.v - 9.396) < 0.02)
  assert.ok(east && east.width > 3.18 && east.height > 3)
  const building = buildingById('academic-building')
  const { floor } = building.rooms.get('entry')
  const inside = populate(floor).windows.find((p) => p.room === 'entry' && Math.abs(p.x - 1.15) < 0.01)
  assert.ok(inside && Math.abs(inside.w - east.width) < 0.015 && Math.abs(inside.z - east.v) < 0.01)
  // Both sides of the short projecting airlock are hatched on A001.
  assert.ok(
    !windows.some((p) => p.v > 11.26 && p.v < 12.38 && [1.08, 4.45].some((x) => Math.abs(p.u + x) < 0.11)),
  )
  assert.equal(blocked(...world(academicAxis, -2.76, 13.24)), false)
})

test('Five clipped posts and their returns lie under the deck and keep the avatar clear', () => {
  assert.equal(academicPosts.length, 5)
  for (const post of academicPosts) {
    const deck = academicRoof(post[2][0] > 0)
    for (const [j, end] of post.slice(2, 5).entries()) {
      const [u, v] = post[j + 1]
      for (const t of [0.1, 0.5, 0.9]) {
        const x = u + (end[0] - u) * t,
          z = v + (end[1] - v) * t
        assert.ok(blocked(...world(academicAxis, x, z), 0.02))
        const edges = deck.map(([a, c], i) => {
          const [b, d] = deck[(i + 1) % deck.length]
          return (b - a) * (z - c) - (d - c) * (x - a)
        })
        assert.ok(edges.every((v) => v >= 0) || edges.every((v) => v <= 0))
      }
    }
  }
})

test('All 123 exposed slots on the lower four levels have glass on the room side', () => {
  const floors = buildingById('academic-building').floors.slice(1, 5)
  const levels = [195.52, 200.092, 204.156, 208.22]
  const outside = glazing().filter((p) => p.height > 7)
  for (const [i, floor] of floors.entries()) {
    const slots = outside.filter((p) => p.bottom < levels[i] + 1)
    assert.equal(slots.length, [29, 30, 32, 32][i])
    const panes = populate(floor).windows
    const matched = new Set()
    for (const { u, v, width } of slots) {
      const hit = panes.filter((w) => Math.hypot(u - w.x, v - w.z) < 0.055)
      assert.equal(hit.length, 1, [floor.label, u, v].join(' '))
      const [w] = hit
      // The projecting biology classroom conceals part of the
      // adjacent west slot. Elsewhere check the complete opening.
      const clipped = i === 1 && w.room === 'a2-office-wash'
      assert.ok(Math.abs(w.w - (clipped ? 0.517 : width + 0.05)) < 0.005, w.room)
      assert.ok(Math.abs(w.head - 3.043) < 0.005, w.room)
      if (!clipped) assert.ok(Math.abs(Math.hypot(u - w.x, v - w.z) - 0.015) < 0.001, w.room)
      matched.add(w)
    }
    assert.equal(matched.size, slots.length)
  }
})

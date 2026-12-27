import { blocks, projections, world } from '../src/layout.js'
import { contextFootprints, contextRoofs } from '../src/neighbors.js'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  anchor,
  project,
  lens,
  framing,
  pick,
  pan,
  rotate,
  stepOrbit,
  siteAt,
  aerialTarget,
  steerOrbit,
} from '../src/orbit.js'
import { ground, surface, bounds, sites, blocked, dist, random, buildings, inside } from '../src/campus.js'
import {
  valley,
  valleyX,
  valleyZ,
  land,
  ridgePoint,
  rayCount,
  outerRadius,
  ringCount,
} from '../src/elevation.js'

test('Aerial overview frames all landmark pins on short and tall screens', () => {
  for (const aspect of [0.38, 0.46, 0.55, 0.83, 0.97, 1, 1.28, 1.6, 1.92, 2.16, 2.55, 3]) {
    const l = lens(framing(null, aspect), aspect)
    for (const s of sites) {
      const pt = project(l, anchor(s))
      assert.ok(
        pt.x > 0.04 && pt.x < 0.96 && pt.y > 0.12 && pt.y < 0.817,
        s.name + ' ' + aspect + ' ' + JSON.stringify(pt),
      )
      const focused = project(lens(framing(s, aspect), aspect), anchor(s))
      assert.ok(Math.abs(focused.x - 0.5) < 0.001 && focused.y > 0.19 && focused.y < 0.61)
    }
  }
})
test('Aerial picks select the building or the same position on open ground', () => {
  for (const aspect of [0.48, 1, 1.6]) {
    const l = lens(framing(null, aspect), aspect)
    for (const id of [0, 1, 4, 5, 6, 9, 11]) {
      const s = sites[id]
      const pt = project(l, { ...s, y: surface(s.x, s.z) })
      const p = pick(l, pt.x, pt.y)
      // At a shallow angle, three approaches are occluded by their own roofs.
      if ((aspect >= 1 && [4, 6].includes(id)) || (aspect === 1.6 && id === 9)) {
        assert.equal(p.site, s)
        continue
      }
      assert.ok(!p.site && dist(s, p) < 0.003, s.name)
      assert.equal(blocked(p.x, p.z), false)
    }
  }
  const front = lens(framing(sites[0], 1.6), 1.6)
  assert.equal(pick(front, 0.5, 0.5).site.id, 0)
  assert.equal(pick(front, 0.5, 0.59).site.id, 0)
  assert.equal(siteAt(-5, 0).id, 0)
  assert.equal(siteAt(11, -37).id, 2)
  assert.equal(siteAt(125, 88).id, 5)
  assert.equal(siteAt(14, 0), null)
})
test('Selecting an entrance canopy or projecting bay on either map goes to its own landmark', () => {
  const overhead = (x, z) =>
    pick({ x, z, y: 90, f: [0, -1, 0], u: [0, 0, 1], r: [1, 0, 0], aspect: 1, tan: 0.5 }, 0.5, 0.5)
  const owners = [1, 1, 2, 2, 2, 3, 3, 3, 3, 6, 6, 4, 5, 5, 5, 5, 0, 1, 10, 10, 9, 9, 9]
  assert.equal(projections.length, owners.length)
  projections.forEach(({ x, z, kind }, i) => {
    assert.equal(siteAt(x, z)?.id, owners[i], kind)
    assert.equal(overhead(x, z)?.site?.id, owners[i], kind)
  })
  for (const { x, z, kind } of contextFootprints) {
    const target = kind === 'greenhouse' ? sites[11] : null
    assert.equal(siteAt(x, z), target)
    assert.equal(overhead(x, z)?.site ?? null, target)
  }
})
test('The walk boundary and the camera respect the outer shops, houses and church towers', () => {
  for (const b of contextFootprints)
    for (const u of [-0.5, 0, 0.5])
      for (const v of [-0.5, 0, 0.5]) assert.ok(blocked(...world(b, b.w * u, b.d * v)))
  for (const b of contextRoofs) {
    const pitch = 0.19
    const d = 26
    const l = lens({ x: b.x, z: b.z + Math.cos(pitch) * d, y: b.y - 2, pitch, yaw: 0, d }, 1)
    assert.ok(l.y > b.y + b.h)
  }
})
test('Aerial navigation preserves limits, clears buildings and respects reduced motion', () => {
  const rng = random(3338)
  const current = framing(null, 1.65),
    goal = framing(sites[5], 1.65)
  assert.equal(stepOrbit(current, goal, 0.017, true), true)
  assert.deepEqual(current, goal)
  assert.equal(stepOrbit(current, goal, 0.017, true), false)
  for (let i = 0; i < 2200; i++) {
    rotate(goal, (rng() - 0.5) * 2, (rng() - 0.5) * 0.54)
    pan(goal, (rng() - 0.5) * 100, (rng() - 0.5) * 85)
    goal.d = 26 + rng() * 191
    stepOrbit(current, goal, 0.025)
    const { x, y, z } = lens(current, 1)
    assert.ok(goal.x >= bounds[0] && goal.x <= bounds[2] && goal.z >= bounds[1] && goal.z <= bounds[3])
    if (Math.abs(x) < 208 && Math.abs(z) < 144) assert.ok(y > ground(x, z) + 4)
    for (const b of buildings) if (inside(b, x, z)) assert.ok(y > b.y + b.h)
  }
})
test('Valley joins the campus grid and the distant horizon', () => {
  assert.equal(land.length, 4 * valleyX * valleyZ)
  assert.ok(land.every((i) => i < 18))
  for (let x = -208; x <= 208; x += 8)
    for (let z = -144; z <= 144; z += 8) {
      assert.ok(Math.abs(valley(x, z) - ground(x, z)) < 0.056)
    }
  for (let i = 0; i < rayCount; i++) {
    const [x, y, z] = ridgePoint(i, 0)
    assert.equal(y, valley(x, z))
    const [u, , v] = ridgePoint(i, ringCount)
    assert.ok(Math.abs(Math.hypot(u, v) - outerRadius) < 1e-5)
  }
})

test('Change annotations stay above the caption and cannot be confused with destinations', async () => {
  const { projects } = await import('../src/changes.js')
  assert.ok(projects.every((s) => s.project && s.id < -1 && !sites.includes(s)))
  for (const [width, h] of [
    [320, 568],
    [390, 844],
    [568, 320],
    [844, 390],
    [1280, 720],
    [1440, 900],
    [600, 720],
  ]) {
    for (const s of projects) {
      const a = width / h,
        l = lens(framing(s, a, h), a)
      for (const v of s.shapes.flat()) {
        const p = project(l, v)
        assert.ok(
          p.x > 0.055 &&
            p.x < 0.918 &&
            p.y * h > 38 &&
            p.y * h < h - (width <= 520 ? 178 : h <= 500 ? 91 : 148),
          s.name + ' ' + width + ' ' + p.x + ' ' + p.y * h,
        )
      }
    }
  }
})

test('The former hospital roof selects the exterior steps at both ends and through the middle', () => {
  for (const [name, b] of Object.entries(blocks)) {
    if (b.kind !== 'old') continue
    const expected = name.startsWith('cedar') ? 7 : name.startsWith('pine') ? 6 : 10
    for (const t of [-0.41, 0, 0.41]) {
      const [x, z] = world(b, 0, t * b.d)
      const s = siteAt(x, z)
      const fromAbove = pick(
        { x, z, y: 90, f: [0, -1, 0], u: [0, 0, 1], r: [1, 0, 0], aspect: 1, tan: 0.5 },
        0.5,
        0.5,
      )
      assert.equal(s, fromAbove.site, name)
      const behindConnector = name === 'hospitalLow' && inside(blocks.pineLink, x, z)
      assert.equal(s?.id, behindConnector ? 6 : expected, name)
      assert.ok(s.legacy)
    }
  }
  assert.equal(sites.filter((s) => s.legacy).length, 3)
})

test('Pointer zoom holds the visible surface under the cursor while clearing nearby roofs', () => {
  for (const aspect of [0.55, 1.6])
    for (const site of [null, ...sites])
      for (const [x, y] of [
        [0.38, 0.6],
        [0.57, 0.541],
        [0.54, 0.437],
        [0.317, 0.497],
      ]) {
        const q = framing(site, aspect)
        for (let step = 0; step < 7; step++) {
          const hit = aerialTarget(lens(q, aspect), x, y)
          assert.ok(hit)
          steerOrbit(q, aspect, 0.77, { x, y })
          const viewed = lens(q, aspect)
          const end = project(viewed, hit)
          assert.ok(Math.hypot((end.x - x) * aspect, end.y - y) < 0.0012)
          assert.ok(q.d >= 12)
          if (Math.abs(viewed.x) < 208 && Math.abs(viewed.z) < 144)
            assert.ok(viewed.y > ground(viewed.x, viewed.z) + 4)
        }
      }
})
test('Two fingers can zoom and translate a terrain anchor at the same time', () => {
  for (const aspect of [0.47, 1.4, 2.2]) {
    const q = framing(sites[0], aspect)
    const p = { x: 0.472, y: 0.55, toX: 0.515, toY: 0.593 }
    const hit = aerialTarget(lens(q, aspect), p.x, p.y)
    steerOrbit(q, aspect, 0.75, p)
    const end = project(lens(q, aspect), hit)
    assert.ok(Math.hypot(end.x - p.toX, end.y - p.toY) < 1e-5)
    const start = { ...q }
    steerOrbit(q, aspect, 0.82)
    assert.deepEqual(q, { ...start, d: start.d * 0.82 })
  }
})

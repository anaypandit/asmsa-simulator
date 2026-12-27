import test from 'node:test'
import assert from 'node:assert/strict'
import { gardenStops } from '../src/pollinators.js'
import { porchCaps, porchTreads, eastBedHeight } from '../src/alumni.js'
import { home, dist, surface, blocked, sites } from '../src/campus.js'
import { world, seligAxis } from '../src/layout.js'
import { areaAt } from '../src/places.js'
import { readLink, destinationLink } from '../src/links.js'
import { roomForPin } from '../src/taps.js'
import { clear, navigatorTo } from '../src/route.js'
import { follow } from '../src/walk.js'

test('The eight garden views keep their names, direction and shareable positions', () => {
  assert.equal(gardenStops.length, 8)
  assert.equal(new Set(gardenStops.map((s) => s.bed)).size, 8)
  assert.equal(areaAt(sites[8].x, sites[8].z), sites[8].name)
  for (const s of gardenStops) {
    assert.ok(roomForPin(s.x, s.z), s.name)
    assert.equal(areaAt(s.x, s.z), s.name)
    const link = new URL(destinationLink(s))
    assert.equal(readLink(link.hash).site, s)
    assert.equal(readLink(link.hash.replace('visit', 'map')).site, s)
    assert.equal(readLink(link.hash + '-other'), null)
  }
})

test('All eight garden views are reachable on foot, including both sides of the Selig stair', () => {
  for (const goal of gardenStops) {
    const route = navigatorTo(goal)
    for (const start of [home, ...gardenStops]) {
      if (start === goal) continue
      const path = route(start)
      assert.ok(path.length, start.name + ' to ' + goal.name)
      for (const hz of [15, 60]) {
        const p = { x: start.x, z: start.z, yaw: 0, face: 0 }
        const trail = path.slice()
        for (let i = 0; i < hz * 60 && trail.length; i++) {
          assert.ok(follow(p, trail, 6.4 / hz, 1 / hz), goal.name)
          assert.ok(!blocked(p.x, p.z))
        }
        assert.ok(dist(p, goal) < 0.003, goal.name)
      }
    }
  }
})

test('Each garden step and the east bed follow their surfaces without a shortcut through the cap', () => {
  for (const tread of porchTreads) {
    for (const v of [-9.26, -9, -8.726]) {
      const [x, z] = world(seligAxis, (tread.from + tread.to) / 2, v)
      assert.ok(!blocked(x, z))
      assert.ok(Math.abs(surface(x, z) - tread.y) < 0.002)
    }
  }
  for (const [a, b, c, d] of porchCaps) {
    for (let u = a; u < b; u += 0.12) assert.ok(blocked(...world(seligAxis, u, (c + d) / 2)))
  }
  for (let u = 4.4; u < 13.94; u += 0.1) {
    const [x, z] = world(seligAxis, u, -8.44)
    assert.ok(Math.abs(surface(x, z) - eastBedHeight(u)) < 0.008)
  }
})

test('The two flights behind the garden meet the lane and the closed upper apron', () => {
  const foot = { x: -9.52, z: -54.21 }
  const top = { x: -13.38, z: -39.55 }
  assert.ok(Math.abs(surface(foot.x, foot.z) + 1.43) < 0.04)
  assert.ok(Math.abs(surface(top.x, top.z) - 4.88) < 0.04)
  assert.ok(blocked(-13.38, -39.07))
  assert.ok(clear({ x: -11, z: -54 }, { x: -8, z: -54 }))
  for (const [start, goal] of [
    [foot, top],
    [top, foot],
  ]) {
    const walker = { ...start, face: 0 }
    const route = navigatorTo(goal)(walker)
    let turn = false
    for (let i = 0; route.length && i < 240; i++) {
      const height = surface(walker.x, walker.z)
      assert.ok(follow(walker, route, 4 / 40, 1 / 40))
      const y = surface(walker.x, walker.z)
      if (Math.hypot(walker.x + 9.31, walker.z + 47.3) < 0.36 && Math.abs(y - 2.15) < 0.02) turn = true
      assert.ok(Math.abs(y - height) < 0.205 && !blocked(walker.x, walker.z))
    }
    assert.ok(turn && dist(walker, goal) < 0.01)
  }
})

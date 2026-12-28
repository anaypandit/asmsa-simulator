import test from 'node:test'
import assert from 'node:assert/strict'
import { dist, footing, move } from '../src/campus.js'
import { westBase, westStair } from '../src/selig-stair.js'
import { datum } from '../src/elevation.js'
import { navigatorTo } from '../src/route.js'
import { follow } from '../src/walk.js'
import { buildingById } from '../src/interior/catalog.js'
import { entrances, threshold, nearby, walkingDoor, crossingPoint } from '../src/interior/portals.js'
import { trip } from '../src/interior/trips.js'
import { previewCache, previewLegs } from '../src/interior/trip-steps.js'
import { visit } from '../src/interior/visit.js'

const hall = buildingById('selig-hall')
const doors = entrances.filter((e) => e.building === hall && e.door.seligLevel != null)
const markers = doors.map(threshold)
const plans = markers.map(navigatorTo)
test('Stacked west doors open on the two upper landings only, with consistent offsets on both sides', () => {
  assert.deepEqual(
    doors.map((e) => e.door.id),
    ['west-2', 'west-3'],
  )
  assert.ok(dist(...markers) < 1e-6)
  for (const entry of doors) {
    const level = entry.door.seligLevel
    const nav = visit(hall, entry.door.from).nav
    for (const shift of [0, -0.14, 0.14]) {
      const p = { ...crossingPoint(entry, shift), yaw: entry.yaw, jump: 0, vy: 0 }
      assert.equal(nearby(p)?.entry, entry)
      assert.equal(p.seligLevel, level)
      assert.ok(Math.abs(footing(p) + datum - westStair.levels[level]) < 1e-6)
      assert.ok(Math.abs(entry.floor.base - footing(p) - datum - 0.149) < 1e-6)
      const encounter = walkingDoor(null, p, 1, 0)
      assert.equal(encounter?.entry, entry)
      assert.ok(Math.abs(encounter.offset - shift) < 1e-6)
      const inside = crossingPoint(entry, encounter.offset, nav)
      assert.ok(Math.abs(inside.z - entry.door.z + shift) < 1e-6)
      assert.equal(walkingDoor(null, { ...p, yaw: p.yaw + Math.PI }, 1, 0), null)
      p.seligLevel = 0
      assert.equal(nearby(p), undefined)
      assert.equal(walkingDoor(null, p, 1, 0), null)
    }
  }
})

test('Guidance can reach either landing from both sides of every flight, even after reversing', () => {
  const start = { ...westBase, yaw: 0, face: 0, jump: 0, vy: 0 }
  const route = plans[1](start).slice(1)
  const from = new Map()
  while (route.length) {
    const goal = route.shift()
    for (let j = 0; j < 2; j++) {
      move(start, (goal.x - start.x) / (2 - j), (goal.z - start.z) / (2 - j))
      if (start.seligLevel == null) continue
      const mid = westStair.levels.every((h) => Math.abs(h - footing(start) - datum) > 0.2)
      if (mid) from.set(start.seligLevel, 1)
      for (const [i, plan] of plans.entries()) {
        const p = { ...start }
        const path = plan(p).slice(1)
        let limit = 500
        while (path.length && limit-- > 0) assert.ok(follow(p, path, 0.169, 0.049))
        assert.ok(!path.length && dist(p, markers[i]) < 0.001)
        assert.equal(nearby(p)?.entry, doors[i])
      }
    }
  }
  assert.equal(from.size, 4)
})

test('Switching between identical map positions in the same preview keeps floor, route and elevator choice', () => {
  const cache = previewCache()
  const descend = cache.ground(westBase)
  for (const i of [1, 0, 1]) {
    const level = 2 * (i + 1)
    assert.equal(descend(markers[i])[0].seligLevel, level)
    for (const elevators of [false, true]) {
      const prefs = { elevators }
      const legs = trip(null, westBase, hall, 'h' + (i + 2) + 'n0', prefs, cache)
      assert.equal(legs[0].entry.door.id, elevators ? 'lawn' : doors[i].door.id)
      const preview = previewLegs(null, westBase, legs, prefs, cache)
      let result
      do {
        result = preview.next()
      } while (!result.done)
      const { steps } = result.value
      assert.equal(
        steps.some((step) => step.kind === 'elevator'),
        elevators,
      )
      assert.equal(
        steps.some((step) => step.stairOnly),
        !elevators,
      )
      if (!elevators) {
        const climb = steps[0]
        assert.equal(climb.west, String(i + 2))
        assert.equal(climb.line.at(-1).seligLevel, level)
        assert.deepEqual(
          [...new Set(climb.line.map((p) => p.seligLevel).filter(Number.isInteger))],
          Array.from({ length: level + 1 }, (_, n) => n),
        )
      }
    }
  }
})

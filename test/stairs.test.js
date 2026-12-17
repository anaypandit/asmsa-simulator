import { walkToRamp, walkToEnd, walkToStair } from '../src/north-walk.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { surface, blocked, dist, home, world } from '../src/campus.js'
import { legacyAxis } from '../src/layout.js'
import { steps, entranceV, returns, formerWalks } from '../src/frontage.js'
import { returnWalk, upper, lower, turnLevel } from '../src/terraces.js'
import { navigatorTo } from '../src/route.js'
import { follow } from '../src/walk.js'

test('Each exterior switchback is continuous and separated from the neighboring flight', () => {
  for (const sign of [-1, 1]) {
    assert.equal(surface(-6, 6.5 * sign), lower)
    assert.equal(surface(-8.4, 6.5 * sign), upper)
    assert.equal(surface(-7.2, 19 * sign), turnLevel)
    for (let z = 6; z < 17.6; z += 0.05) assert.ok(blocked(-7.21, z * sign))
    for (let i = 1; i < returnWalk.length; i++) {
      const [x, z] = returnWalk[i - 1],
        [u, v] = returnWalk[i]
      let y = surface(x, sign * z)
      for (let j = 1; j <= 400; j++) {
        const a = x + ((u - x) * j) / 400,
          b = sign * (z + ((v - z) * j) / 400)
        assert.ok(!blocked(a, b, 0.61))
        const next = surface(a, b)
        assert.ok(Math.abs(next - y) < 0.17)
        y = next
      }
    }
  }
})
test('Auto-walk follows the turn at each tower landing on the way up and down', () => {
  for (const sign of [-1, 1]) {
    const top = { x: -8.42, z: sign * 6.51 }
    for (const [start, goal] of [
      [home, top],
      [top, home],
    ]) {
      const p = { ...start, yaw: 0, face: 0 }
      const route = navigatorTo(goal)(p).slice(1)
      let turned = false
      for (let j = 0; route.length && j < 2000; j++) {
        const height = surface(p.x, p.z)
        assert.ok(follow(p, route, 3.85 / 30, 1 / 30))
        if (p.x < -6 && p.z * sign > 17.63) turned = true
        assert.ok(Math.abs(surface(p.x, p.z) - height) < 0.21)
      }
      assert.ok(turned && dist(p, goal) < 0.01)
    }
  }
})
test('The five Whittington flights share their exact tread heights with the avatar', () => {
  assert.equal(steps.length, 16)
  let previous = -Infinity
  for (const s of steps) {
    const u = (s.x0 + s.x1) / 2
    assert.ok(blocked(...world(legacyAxis, u, entranceV)))
    for (const d of [-1, 1]) {
      const [x, z] = world(legacyAxis, u, entranceV + d * 1.184)
      assert.ok(!blocked(x, z, 0.6))
      assert.equal(surface(x, z), s.y)
    }
    assert.ok(s.y > previous)
    previous = s.y
  }
})

test('Both side returns at the former hospital meet the drive and carry the automatic walker', () => {
  assert.equal(returns.length, 14)
  for (const { a, b, y } of returns) {
    const v = (a + b) * 0.5
    const p = world(legacyAxis, 24.743, v)
    assert.equal(surface(...p) + 206, y)
    assert.ok(!blocked(...p, 0.61))
    assert.ok(blocked(...world(legacyAxis, 25.571, v)))
  }
  assert.ok(blocked(...world(legacyAxis, 23.791, entranceV)))
  for (const row of formerWalks) {
    const [a, b] = [row[0], row.at(-1)].map(([x, z]) => ({ x, z }))
    for (const [start, goal] of [
      [a, b],
      [b, a],
    ]) {
      const p = { ...start, yaw: 0, face: 0 }
      const route = navigatorTo(goal)(p).slice(1)
      const distToGoal = route.reduce((sum, q, i) => sum + dist(q, i ? route[i - 1] : p), 0)
      assert.ok(distToGoal < 26)
      for (let i = 0; route.length && i < 480; i++) {
        const y = surface(p.x, p.z)
        assert.ok(follow(p, route, 3.85 / 30, 1 / 30))
        assert.ok(Math.abs(y - surface(p.x, p.z)) < 0.2)
      }
      assert.ok(dist(p, goal) < 0.01)
    }
  }
})
test('The return ramp beside the residence lot and its neighboring stair meet the same landing', () => {
  for (const [x, z, h] of [
    [-28, -31, 5.886],
    [-19.5, -31, 6.445],
    [-19.5, -29, 6.445],
    [-28, -29, 7.116],
    [-28, -27, 7.116],
  ]) {
    assert.ok(Math.abs(surface(x, z) - h) < 0.001)
    assert.ok(!blocked(x, z, 0.61))
  }
  for (const line of [walkToRamp, walkToStair, walkToEnd]) {
    let y = surface(...line[0])
    for (let i = 1; i < line.length; i++) {
      const [a, b] = line[i - 1],
        [x, z] = line[i]
      for (let j = 1; j <= 260; j++) {
        const u = a + ((x - a) * j) / 260,
          v = b + ((z - b) * j) / 260
        assert.ok(!blocked(u, v, 0.61))
        const level = surface(u, v)
        assert.ok(Math.abs(level - y) < 0.182)
        y = level
      }
    }
  }
  for (let x = -29.1; x < -20.5; x += 0.1) assert.ok(blocked(x, -30))
  const low = { x: -26, z: -31 },
    high = { x: -26, z: -29 }
  for (const [start, goal] of [
    [low, high],
    [high, low],
  ]) {
    const p = { ...start, yaw: 0, face: 0 }
    const route = navigatorTo(goal)(p).slice(1)
    assert.ok(route.length > 1)
    for (let j = 0; route.length && j < 480; j++) {
      const before = surface(p.x, p.z)
      assert.ok(follow(p, route, 4 / 30, 1 / 30))
      assert.ok(Math.abs(surface(p.x, p.z) - before) < 0.185)
    }
    assert.ok(dist(p, goal) < 0.01)
  }
})

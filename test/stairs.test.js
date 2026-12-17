import test from 'node:test'
import assert from 'node:assert/strict'
import { surface, blocked, dist, home, world } from '../src/campus.js'
import { legacyAxis } from '../src/layout.js'
import { steps, entranceV } from '../src/frontage.js'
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
    const [x, z] = world(legacyAxis, (s.x0 + s.x1) / 2, entranceV)
    assert.ok(!blocked(x, z, 0.6))
    assert.equal(surface(x, z), s.y)
    assert.ok(s.y > previous)
    previous = s.y
  }
})

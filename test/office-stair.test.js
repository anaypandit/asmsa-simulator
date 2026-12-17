import test from 'node:test'
import assert from 'node:assert/strict'
import { officeDecks, officeDeck } from '../src/office-stair.js'
import { cabAxis, world } from '../src/layout.js'
import { blocked, sites, surface, dist } from '../src/campus.js'
import { follow } from '../src/walk.js'
import { navigatorTo } from '../src/route.js'
import { pinView } from '../src/places.js'
import { roomForPin, walkSpot } from '../src/taps.js'
import { arrivalHeading, cameraDistance, cameraRay } from '../src/camera.js'

test('The exterior staircase has two full flights with closed sides and no step through the rail', () => {
  assert.equal(officeDecks.length, 27)
  for (const [i, [a, b, high]] of officeDecks.entries()) {
    const v = (a + b) / 2
    const p = world(cabAxis, 13.351, v)
    assert.equal(blocked(...p), false)
    assert.ok(Math.abs(surface(...p) + 206 - high) < 1e-6)
    assert.equal(blocked(...world(cabAxis, 14.17, v)), true)
    if (i) {
      const [, end, y] = officeDecks[i - 1]
      assert.ok(Math.abs(a - end) < 1e-6)
      assert.ok(Math.abs(high - y - 4.385 / 26) < 1e-6)
    }
  }
  for (let u = 12.22; u < 15.87; u += 0.061)
    for (let v = -6.12; v < 4.36; v += 0.083) {
      const p = world(cabAxis, u, v)
      if (blocked(...p)) continue
      for (let j = 0; j < 8; j++) {
        const t = (j * Math.PI) / 4,
          q = world(cabAxis, u + Math.cos(t) * 0.13, v + Math.sin(t) * 0.13)
        if (!blocked(...q)) assert.ok(Math.abs(surface(...p) - surface(...q)) < 0.215)
      }
    }
})

test('A shared landing pin faces over the court and remains reachable from every destination', () => {
  const pin = { x: 31.05, z: 24.91 }
  const { x, z } = pin
  assert.equal(roomForPin(x, z), true)
  assert.equal(walkSpot(pin, sites[0]), pin)
  const view = pinView(x, z)
  assert.equal(view.area, 'Administration landing')
  const yaw = arrivalHeading(x, z, Math.atan2(view.tx - x, view.tz - z), true)
  const y = officeDeck(x, z) + 1.62
  assert.ok(cameraDistance({ x, z, y }, cameraRay(yaw + Math.PI, view.pitch), 6) > 5)
  const toPin = navigatorTo(pin)
  for (const site of sites) {
    for (const [start, end, path] of [
      [site, pin, toPin(site)],
      [pin, site, navigatorTo(site)(pin)],
    ]) {
      assert.ok(path.length > 1)
      for (const [speed, hz] of [
        [1.45, 24],
        [3.85, 60],
        [8.3, 12],
      ]) {
        const p = { ...start, face: 0, yaw: 0 },
          trail = path.slice()
        let limit = 20000
        while (trail.length && limit-- > 0) assert.ok(follow(p, trail, speed / hz, 1 / hz))
        assert.ok(limit > 0 && dist(p, end) < 0.01)
      }
    }
  }
})

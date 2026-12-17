import test from 'node:test'
import assert from 'node:assert/strict'
import { PerspectiveCamera, Vector3 } from 'three'
import { onFootRay } from '../src/orbit.js'
import { home, surface, dist, blocked, sites } from '../src/campus.js'
import { clear } from '../src/route.js'
import { sceneTaps, walkSpot } from '../src/taps.js'

test('Two taps must be close together, on the same input, and separate from drags or pinches', () => {
  const { reset, release } = sceneTaps()
  function tap(timeStamp, x = 100, y = 100, type = 'touch', moved = false, duration = 50) {
    return release(
      { timeStamp, clientX: x, clientY: y, pointerType: type, button: 0 },
      { down: timeStamp - duration, moved },
    )
  }
  assert.equal(tap(0), false)
  assert.equal(tap(200, 119, 112), true)
  assert.equal(tap(400), false)
  assert.equal(tap(571, 100, 100, 'touch', true), false)
  assert.equal(tap(622), false)
  assert.equal(tap(729, 100, 111, 'mouse'), false)
  assert.equal(tap(827, 100, 100, 'mouse'), false)
  assert.equal(tap(908, 102, 98, 'mouse'), true)
  assert.equal(tap(1083), false)
  reset()
  assert.equal(tap(1300), false)
  assert.equal(tap(1700), false)
  assert.equal(tap(2100, 100, 100, 'touch', false, 455), false)
  assert.equal(tap(2276), false)
})
test('Walking camera hits match the lawn and Student Center, ignoring an avatar, lamp or sky', () => {
  const origin = { x: home.x, y: surface(home.x, 0) + 1.62, z: 0 }
  assert.equal(onFootRay(origin, [-1, 0, 0]).site, sites[0])
  assert.equal(onFootRay(origin, [0, 1, 0]), null)
  assert.equal(onFootRay({ x: 145, y: surface(140.558, 52.666) + 1.8, z: 52.666 }, [-1, 0, 0]), null)
  const avatar = { x: home.x, y: surface(home.x, 0), z: 0, a: home.yaw, w: 0.644, d: 0.717, h: 1.919 }
  for (const [w, h] of [
    [1280, 800],
    [390, 844],
    [844, 390],
    [320, 568],
  ]) {
    const camera = new PerspectiveCamera(w < h ? 73 : 68, w / h, 0.071, 3300)
    camera.position.set(home.x + 6 * Math.cos(0.095), surface(home.x, 0) + 1.27 + 6 * Math.sin(0.095), 0)
    camera.rotation.set(0.024, home.yaw + Math.PI, 0, 'YXZ')
    camera.updateMatrixWorld()
    const hit = (u, v) => {
      const ray = new Vector3(2 * u - 1, 1 - 2 * v, 0.5).unproject(camera).sub(camera.position).normalize()
      return onFootRay(camera.position, ray.toArray(), avatar)
    }
    assert.equal(hit(0.5, 0.34).site, sites[0])
    assert.equal(hit(0.5, 0.64), null)
    const land = hit(w < h ? 0.699 : 0.592, 0.605),
      pin = walkSpot(land, home)
    assert.ok(pin && !blocked(pin.x, pin.z, 0.8))
    assert.ok(dist(land, pin) < 0.3)
    assert.ok(clear(land, pin, 0.4))
    assert.ok(dist(home, pin) > 6 && dist(home, pin) < 11)
  }
  assert.equal(walkSpot({ x: 25.92, z: -4.18 }, home), null)
  assert.equal(walkSpot({ x: 1600, z: -31 }, home), null)
})

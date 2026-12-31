import test from 'node:test'
import assert from 'node:assert/strict'
import { surface, paths, blocked, dist } from '../src/campus.js'
import {
  northAxis,
  northTreads,
  courtApproach,
  stepAxis,
  courtHandrails,
  northHandrails,
} from '../src/path-stairs.js'
import { halfDepth, halfWidth } from '../src/elevation.js'
import { patch } from '../src/relief.js'
import { Mesh, Raycaster, Vector3 } from 'three'
import { roomForPin } from '../src/taps.js'
import { pinView } from '../src/places.js'
import { cameraRay, arrivalHeading, cameraDistance } from '../src/camera.js'
import { world } from '../src/layout.js'
import { terrainBed } from '../src/landings.js'
import { clear, navigatorTo } from '../src/route.js'

test('The Whittington and Academic walks do not inherit the tilt of the planting banks', () => {
  for (const id of [47, 50]) {
    const route = paths[id]
    let count = 0
    for (let i = 1; i < route.length; i++) {
      const [x, z] = route[i - 1],
        [u, v] = route[i]
      const length = Math.hypot(u - x, v - z)
      const c = (u - x) / length,
        s = (v - z) / length
      const width = 0.78 * route.width
      for (let d = 0.25; d < length - 0.2; d += 0.2) {
        const px = x + c * d,
          pz = z + s * d
        const side = (q) => surface(px - (q * s * width) / 2, pz + (q * c * width) / 2)
        const cross = Math.abs(side(1) - side(-1)) / width
        const grade =
          Math.abs(surface(px + c * 0.2, pz + s * 0.2) - surface(px - c * 0.2, pz - s * 0.2)) / 0.4
        assert.ok(cross < 0.025, 'Path ' + id + ' cross slope ' + cross)
        assert.ok(grade < 0.1, 'Path ' + id + ' grade ' + grade)
        count++
      }
    }
    assert.ok(count > 70)
  }
})
test('Level treads support walkers above the terrain, and the rails stop lateral shortcuts', () => {
  for (const [steps, at] of [
    [courtApproach, (s, t) => [stepAxis + t, s]],
    [northTreads, (s, t) => world(northAxis, s, t)],
  ]) {
    for (const [i, [a, b, h]] of steps.entries()) {
      if (i) assert.ok(Math.abs(h - steps[i - 1][2]) < 0.17)
      for (const t of [-0.55, 0, 0.55]) {
        const [x, z] = at((a + b) * 0.5, t)
        assert.equal(surface(x, z), h)
        assert.ok(terrainBed(x, z) < h - 0.02)
        if (!t) assert.ok(!blocked(x, z))
      }
    }
  }
  for (const rail of [...courtHandrails, ...northHandrails]) assert.ok(blocked(rail.x, rail.z))
  assert.equal(courtApproach.length, 29)
  assert.equal(northTreads.length, 9)
  for (const [a, b] of courtApproach.slice(1, -1)) assert.ok(Math.abs(b - a - 0.2972) < 0.0001)
})
test('The diagonal approach at the north end is traversable in both directions', () => {
  const a = { x: -85.3, z: -20.2 },
    b = { x: -80, z: -28.8 }
  for (const [start, end] of [
    [a, b],
    [b, a],
  ]) {
    const route = navigatorTo(end)(start)
    assert.ok(route.length > 1)
    let length = 0
    for (let i = 1; i < route.length; i++) {
      assert.ok(clear(route[i - 1], route[i]))
      length += dist(route[i - 1], route[i])
    }
    assert.ok(length < 12)
  }
})
function meshSampler(tol) {
  const meshes = new Map(),
    ray = new Raycaster(new Vector3(0, 34, 0), new Vector3(0, -1, 0))
  return (x, z) => {
    const a = Math.floor((x + halfWidth) / 32) * 32 - halfWidth,
      b = Math.floor((z + halfDepth) / 32) * 32 - halfDepth,
      k = a + 1024 * b
    if (!meshes.has(k)) meshes.set(k, new Mesh(patch(a, b, terrainBed, tol)))
    ray.ray.origin.set(x, 34, z)
    return ray.intersectObject(meshes.get(k))[0]?.point.y
  }
}

test('The rendered paths meet the landing and stay below the treads on both terrain settings', () => {
  for (const tolerance of [0.024, 0.06]) {
    const height = meshSampler(tolerance)
    for (const id of [4, 24, 47, 50]) {
      const line = paths[id]
      for (let i = 1; i < line.length; i++) {
        const [x, z] = line[i - 1],
          [u, v] = line[i]
        const length = Math.hypot(x - u, z - v)
        for (let d = 0.25; d < length; d += 0.39) {
          const a = x + ((u - x) * d) / length,
            b = z + ((v - z) * d) / length
          // On the solid landing the slab itself carries the walker.
          if (Math.abs(terrainBed(a, b) - surface(a, b)) > 0.001) continue
          assert.ok(
            Math.abs(height(a, b) - surface(a, b)) < 0.01,
            'Path ' + id + ' ground mismatch at ' + a + ',' + b,
          )
        }
      }
    }
    for (const [steps, at] of [
      [courtApproach, (s, t) => [stepAxis + t, s]],
      [northTreads, (s, t) => world(northAxis, s, t)],
    ]) {
      for (const [a, b, h] of steps)
        for (const offset of steps === courtApproach ? [-0.79, -0.62, 0, 0.62, 0.79] : [-0.62, 0, 0.62])
          for (const fraction of [0.08, 0.5, 0.92]) {
            assert.ok(height(...at(a + (b - a) * fraction, offset)) < h - 0.02)
          }
    }
  }
})
test('Shared stair pins face along the steps without colliding with the flagpoles', () => {
  for (const [x, z] of [
    [stepAxis, 44.05],
    [stepAxis, 40],
    [stepAxis, 35.58],
    [-83.4, -25.23],
  ]) {
    assert.ok(roomForPin(x, z))
    const view = pinView(x, z)
    const yaw = Math.atan2(view.tx - x, view.tz - z)
    assert.ok(view.framed)
    const heading = arrivalHeading(x, z, yaw, true)
    const target = { x, y: surface(x, z) + 1.27, z }
    assert.ok(cameraDistance(target, cameraRay(heading, Math.max(-0.65 / 6, view.pitch)), 6) > 3)
  }
  assert.ok(!roomForPin(-2.57, 35.12))
})

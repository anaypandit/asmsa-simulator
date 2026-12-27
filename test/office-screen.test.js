import test from 'node:test'
import assert from 'node:assert/strict'
import { PerspectiveCamera, Vector3 } from 'three'
import { viewpoints, setViewpoint } from '../src/viewpoints.js'
import { cabAxis, officeLights, world } from '../src/layout.js'
import {
  officeCourtBays,
  officeVents,
  highScreenEnd,
  lawnFront,
  wallFittings,
} from '../src/office-entry.js'
import { buildingById } from '../src/interior/catalog.js'
import { populate } from '../src/interior/level.js'
import { blocked, surface, dist } from '../src/campus.js'
import { clear, navigatorTo } from '../src/route.js'
import { cameraDistance, cameraRay } from '../src/camera.js'
import { flagWall } from '../src/flag-walk.js'

function projection(code) {
  const camera = new PerspectiveCamera()
  const shot = viewpoints.find((p) => p.code === code)
  const [w, h] = shot.lens
  setViewpoint(camera, shot)
  camera.updateMatrixWorld()
  return (x, z, y) => {
    const p = new Vector3(x, y, z).project(camera)
    return [((p.x + 1) * w) / 2, ((1 - p.y) * h) / 2]
  }
}

test('The ten screen grilles agree with both lawn photographs and stay below the caps', () => {
  // Pixels on enlarged crops of B and C, left to right. Fit the two
  // ends separately for each frame to remove the global camera shift.
  const samples = [
    ['courtyard', 190, 814, [237, 311, 382, 449, 513, 568, 626, 682, 750, 779]],
    ['clock', 104, 824, [158, 246, 333, 409, 484, 552, 617, 678, 756, 792]],
  ]
  assert.equal(officeVents.length, 10)
  for (const [code, left, right, centers] of samples) {
    const project = projection(code)
    const x = (u) => project(...world(cabAxis, u, -7.54), 0.29)[0]
    const from = x(4.116),
      to = x(-10.87)
    for (const [j, p] of centers.entries()) {
      const { u, head, width } = officeVents[j]
      const px = from + ((p - left) * (to - from)) / (right - left)
      assert.ok(x(u + 0.13) < px && px < x(u - 0.13), code + ' grille ' + j)
      assert.ok(head < (j >= 8 ? 207.479 : 206.912))
      assert.ok(j >= 8 ? u + width / 2 < highScreenEnd : u - width / 2 > highScreenEnd)
    }
  }
  for (const [j, u] of wallFittings.entries()) {
    for (const bay of officeCourtBays)
      assert.ok(Math.abs(u - bay.u) > bay.width / 2 + (j === 7 ? 0.0815 : 0.116))
  }
})

test('The upper facade lights and the lamp beside the glazed leaf match the reference views', () => {
  for (const [code, index, x, y] of [
    ['clock', 6, 421, 231],
    ['clock', 5, 597, 262],
    ['clock', 4, 725, 285],
    ['pine', 0, 370, 219],
    ['pine', 1, 532, 211],
    ['pine', 2, 731, 207],
    ['clock', 9, 460, 355],
    ['stairs', 9, 515.36, 386.58],
  ]) {
    const [s, t] = projection(code)(...officeLights[index])
    assert.ok(Math.hypot(s - x, t - y) < 4.2, code + ' ' + index)
  }
})

test('The welcome lobby uses two entrance leaves and three adjacent lights on the same five-bay grid', () => {
  const level = populate(buildingById('administration').floors[1])
  const d = level.openings.find((p) => p.from === 'welcome' && p.external)
  const side = level.windows.find((p) => p.room === 'welcome' && p.w > d.w)
  const [x, z] = world(cabAxis, d.x, d.z)
  const [right] = world(cabAxis, side.x, side.z)
  const { mid, width, sill, head } = lawnFront
  const check = (x, y) => assert.ok(Math.abs(x - y) < 1e-6)
  check(x, mid - width * 0.3)
  check(z, lawnFront.z)
  check(d.w, (2 * width) / 5)
  check(d.h, head - sill)
  check(side.head, d.h)
  check(right - side.w / 2, x + d.w / 2 + 0.079)
  check(right + side.w / 2, mid + width / 2)
  assert.equal(d.transom.columns, 1)
})

test('Flag walk stays level across the slab and the camera clears the wall on both approaches', () => {
  for (const { x, z } of flagWall) assert.ok(blocked(x, z))
  for (let z = 21.17; z < 33.95; z += 0.095) {
    assert.ok(!blocked(-1, z))
    assert.ok(Math.abs(surface(-1.71, z) - surface(-0.381, z)) < 0.006)
    assert.ok(Math.abs(surface(-1, z) - surface(-1, z + 0.18)) < 0.002)
    for (const yaw of [0, Math.PI]) {
      const target = { x: -1.029, z, y: surface(-1.029, z) + 1.455 }
      assert.equal(cameraDistance(target, cameraRay(yaw, 0.215), 5.52), 5.52)
    }
  }
})
test('The automatic route uses the short turn beside the flags, both ways', () => {
  const lawn = { x: -1.22, z: 18.8 },
    door = { x: lawnFront.door, z: 27.98 },
    bottom = { x: -1.85, z: 45.78 }
  for (const [a, b] of [
    [lawn, bottom],
    [bottom, lawn],
    [door, bottom],
    [bottom, door],
  ]) {
    const path = navigatorTo(b)(a)
    assert.ok(path.length > 1)
    assert.ok(path.some((p) => Math.abs(p.x + 1.85) < 0.5 && p.z >= 35 && p.z <= 38))
    let length = 0
    for (let i = 1; i < path.length; i++) {
      assert.ok(clear(path[i - 1], path[i]))
      length += dist(path[i - 1], path[i])
    }
    assert.ok(length < dist(a, b) + 4)
  }
})

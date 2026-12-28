import test from 'node:test'
import assert from 'node:assert/strict'
import { PerspectiveCamera, Vector3 } from 'three'
import { viewpoints, setViewpoint } from '../src/viewpoints.js'
import { stairHeading, officeDeck, landingDoor } from '../src/office-stair.js'
import { entrances, threshold } from '../src/interior/portals.js'
import { cabAxis, officeLights, world, local } from '../src/layout.js'
import {
  officeCourtBays,
  officeVents,
  highScreenEnd,
  lawnFront,
  wallFittings,
} from '../src/office-entry.js'
import { buildingById } from '../src/interior/catalog.js'
import { populate } from '../src/interior/level.js'
import { blocked, surface, dist, home } from '../src/campus.js'
import { clear, navigatorTo } from '../src/route.js'
import { cameraDistance, cameraRay } from '../src/camera.js'
import { dormantGrass } from '../src/turf.js'
import { pavingPaths } from '../src/grounds.js'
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

test('The central walk and both diagonal edges remain in the clock tower photograph', () => {
  const project = projection('clock')
  // Find the point on the actual concrete edge under each marked image
  // column. Keep the height query 2 mm inside the slab to avoid its lip.
  function rowAt(path, side, column) {
    for (let i = 1; i < path.length; i++) {
      const [x, z] = path[i - 1],
        [x1, z1] = path[i]
      const dx = x1 - x,
        dz = z1 - z
      const offset = ((path.width / 2 - 0.002) * side) / Math.hypot(dx, dz)
      const u = x - offset * dz,
        v = z + offset * dx
      const point = (t) => {
        const a = u + t * dx,
          b = v + t * dz
        return project(a, b, surface(a, b))
      }
      if (point(0)[0] < column || point(1)[0] > column) continue
      let lo = 0,
        hi = 1
      for (let k = 0; k < 16; k++) {
        const t = (lo + hi) * 0.5
        if (point(t)[0] > column) lo = t
        else hi = t
      }
      return point(lo)[1]
    }
    assert.fail('No crossing at column ' + column)
  }
  for (const [i, side, marks] of [
    [
      3,
      1,
      [
        [339, 647],
        [501, 638],
        [755, 623],
        [967, 611],
      ],
    ],
    [
      5,
      1,
      [
        [490, 507],
        [694, 510],
        [898, 513],
        [966, 514],
      ],
    ],
    [
      5,
      -1,
      [
        [490, 513],
        [694, 517],
        [898, 521],
        [966, 522],
      ],
    ],
  ])
    for (const [x, y] of marks) {
      const row = rowAt(pavingPaths[i], side, x)
      assert.ok(Math.abs(row - y) < 5, 'column ' + x + ' row ' + row + ' expected ' + y)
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

test('Flag walk follows the surveyed fall, stays level across the slab and the camera clears the wall on both approaches', () => {
  for (const [z, y] of [
    [29.625, 205.77],
    [31.125, 205.76],
    [31.875, 205.74],
    [32.625, 205.74],
    [33.375, 205.7],
    [34.125, 205.69],
    [34.875, 205.69],
    [35.625, 205.63],
  ])
    assert.ok(Math.abs(206 + surface(-1, z) - y) < 0.035)
  for (const { x, z } of flagWall) assert.ok(blocked(x, z))
  for (let z = 21.17; z < 33.95; z += 0.095) {
    assert.ok(!blocked(-1, z))
    assert.ok(Math.abs(surface(-1.71, z) - surface(-0.381, z)) < 0.006)
    assert.ok(Math.abs(surface(-1, z) - surface(-1, z + 0.18)) < (z < 30.3 ? 0.002 : 0.0064))
    for (const yaw of [0, Math.PI]) {
      const target = { x: -1.029, z, y: surface(-1.029, z) + 1.455 }
      assert.equal(cameraDistance(target, cameraRay(yaw, 0.215), 5.52), 5.52)
    }
  }
})
test('The automatic route follows the straight approach beside the flags, both ways', () => {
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
    assert.ok(path.some((p) => Math.abs(p.x + 1.115) < 0.21 && p.z >= 35 && p.z <= 38))
    let length = 0
    for (let i = 1; i < path.length; i++) {
      assert.ok(clear(path[i - 1], path[i]))
      length += dist(path[i - 1], path[i])
    }
    assert.ok(length < dist(a, b) + 4)
  }
})

test('Dated winter lawn views change cover smoothly and the lighting presets keep the summer turf', () => {
  const date = (day) => new Date(day + 'T18:00:00Z')
  const dec = date('2024-12-10')
  assert.equal(dormantGrass('Photo', dec), 1)
  assert.equal(dormantGrass('Local', date('2025-01-01')), 1)
  assert.equal(dormantGrass('Local', date('2025-07-12')), 0)
  const fall = dormantGrass('Photo', date('2024-11-21'))
  assert.ok(fall > 0 && fall < 1)
  for (const preset of ['Day', 'Cloudy', 'Dusk', 'Night']) assert.equal(dormantGrass(preset, dec), 0)
})

test('Both flight directions stay centered with a clear fixed view for reduced motion', () => {
  const portal = entrances.find((e) => e.building.id === 'administration' && e.door.id === 'landing')
  const landing = threshold(portal)
  for (const [a, b] of [
    [home, landing],
    [landing, home],
  ]) {
    const route = navigatorTo(b)(a)
    const frame = stairHeading(a, route.slice(1), false)
    const delta = cameraRay(frame.yaw, frame.pitch)
    const ascent = a === home
    const line = route
      .map((p) => local(cabAxis, p.x, p.z))
      .filter((_, i) => officeDeck(route[i].x, route[i].z) != null)
    assert.ok(line.length >= 2)
    for (let i = 0; i < line.length; i++) {
      const [u, v] = line[i]
      assert.ok(Math.abs(u - landingDoor.u - landingDoor.apron) < 0.001)
      if (i) assert.ok((v - line[i - 1][1]) * (ascent ? 1 : -1) > 0)
    }
    const eye = stairHeading(a, route.slice(1), true)
    assert.equal(eye.yaw, frame.yaw)
    assert.equal(eye.pitch < 0, ascent)
    for (let v = -5.6; v <= 2.98; v += 0.11) {
      const [x, z] = world(cabAxis, landingDoor.u + landingDoor.apron, v)
      const y = surface(x, z) + 1.27
      assert.equal(cameraDistance({ x, y, z }, delta, 5.52), 5.52)
    }
  }
  assert.equal(stairHeading(home, [{ x: 12, z: 1 }], false), undefined)
})

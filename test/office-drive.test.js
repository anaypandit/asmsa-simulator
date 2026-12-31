import { test } from 'node:test'
import assert from 'node:assert/strict'
import { blocked, move, sites, surface } from '../src/campus.js'
import { cabAxis, world, blocks, officeFixtures, officeLights, local } from '../src/layout.js'
import {
  driveway,
  driveLip,
  driveEnd,
  driveFoot,
  driveCover,
  rockHeight,
  rockToe,
} from '../src/office-drive.js'
import { officeGlazing, officeShelves, pineGlazing } from '../src/office-entry.js'
import { navigatorTo } from '../src/route.js'

test('The Pine Street drive rises continuously past the cut on the left and remains open in both directions', () => {
  for (const offset of [1.62, 2.12, 2.67]) {
    let prev = -Infinity
    const foot = (u) => world(cabAxis, u, driveLip(u) + offset)
    const a = -9.4,
      b = 14.6
    for (let i = 0; i <= 300; i++) {
      const u = a + ((b - a) * i) / 300
      const p = foot(u)
      assert.equal(blocked(...p, 0.6), false)
      const y = surface(...p) + 206
      assert.ok(y > prev)
      assert.ok(Math.abs(y - driveway(u, driveLip(u) + offset)) < 0.059)
      prev = y
    }
    for (const [s, t] of [
      [a, b],
      [b, a],
    ]) {
      const [x, z] = foot(s),
        [X, Z] = foot(t)
      const walker = { x, z }
      move(walker, X - x, Z - z)
      assert.ok(Math.hypot(walker.x - X, walker.z - Z) < 0.001)
      assert.ok(navigatorTo(sites[1])(walker).length)
      assert.ok(navigatorTo(walker)(sites[1]).length)
    }
  }
  for (let u = driveFoot; u <= driveEnd; u += 0.046) assert.ok(blocked(...world(cabAxis, u, driveLip(u))))
  for (let u = driveEnd + 0.04; u < 14.61; u += 0.068) {
    const v = rockToe(u)
    assert.ok(blocked(...world(cabAxis, u, v)))
    assert.ok(Math.abs(rockHeight(u, v) - driveway(u, v)) < 1e-5)
  }
})

test('The apron beside the clock entrance blends into the downhill drive without an extra step', () => {
  for (const x of [14.9, 15.25, 15.514, 15.8, 16.13]) {
    let prev = surface(x, 47.15)
    for (let z = 47.2; z < 48.85; z += 0.05) {
      const y = surface(x, z)
      assert.ok(Math.abs(y - prev) < 0.03, `drive at ${x}, ${z}`)
      prev = y
    }
  }
  assert.ok(Math.abs(surface(15.514, 47.914) + 5.18) < 0.055)
})

test('The shared graded shoulder closes over the drop with upward-facing triangles', () => {
  let area = 0
  driveCover(([[x, y, z], [a, b, c], [d, e, f]]) => {
    for (const h of [y, b, e]) assert.ok(h > -5.32 && h < -0.32)
    const twice = (z - c) * (x - d) - (x - a) * (z - f)
    assert.ok(twice > 0)
    area += twice / 2
  })
  assert.ok(area > 38 && area < 40)
})

test('The clock entrance has a recessed joining wall, three window banks and two rows of solar shades per upper floor', () => {
  const x = 9.5,
    z = 41.0
  assert.equal(blocked(x, z, 0.8), false)
  assert.ok(blocked(x, 39.315))
  assert.ok(Math.abs(surface(x, z) + 206 - 201.36) < 0.035)
  assert.ok(navigatorTo({ x, z })(sites[1]).length)
  assert.ok(blocks.cabJoint.w > 2.7)
  assert.deepEqual(
    officeGlazing.map((v) => v.columns),
    [6, 3, 8],
  )
  assert.deepEqual(
    pineGlazing.map((v) => v.large?.[2] ?? 0),
    [3, 0, 4],
  )
  assert.deepEqual(
    pineGlazing.map((v) => v.small.length),
    [1, 3, 0],
  )
  assert.deepEqual(
    officeShelves.map((y) => Math.round(y * 10)),
    [2077, 2089, 2113, 2129],
  )
})

test('Administration fixtures project from their supporting walls', () => {
  const shells = Object.values(blocks).filter((b) => b.kind === 'cab' || b.kind === 'cabEnd')
  assert.equal(officeLights.length, 11)
  for (const [i, [axis, side, plane, t, y]] of officeFixtures.entries()) {
    const [x, z, h] = officeLights[i]
    const [a, b] = local(axis, x, z)
    const [across, along] = side.startsWith('x') ? [a, b] : [b, a]
    assert.ok(Math.abs(along - t) < 1e-6)
    const lens = i === 3 ? 0.148 : i === 9 ? 0.164 : 0.329
    assert.ok(Math.abs((across - plane) * (side.endsWith('+') ? 1 : -1) - lens) < 1e-6)
    assert.equal(h, y)
    const [mx, mz] = side.startsWith('x') ? world(axis, plane, t) : world(axis, t, plane)
    assert.ok(
      shells.some((wall) => {
        const [u, v] = local(wall, mx, mz)
        const ux = Math.abs(u) - wall.w * 0.5,
          vz = Math.abs(v) - wall.d * 0.5
        return Math.abs(Math.max(ux, vz)) < 0.025
      }),
      'fixture ' + i,
    )
  }
})

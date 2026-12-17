import test from 'node:test'
import assert from 'node:assert/strict'
import { paths, crossings } from '../src/grounds.js'
import { surface, blocked, sites, dist } from '../src/campus.js'
import { clear, crossingAt, roadEdge, navigatorTo } from '../src/route.js'
import { arrivalHeading } from '../src/camera.js'
import { avenueView, avenueDistance, placeGap, placeDistance } from '../src/junction.js'
import { courtHeights } from '../src/landings.js'
import { slabJoints } from '../src/joints.js'
import { windowOrigin, windowSize, span, fadeStart, fadeEnd } from '../src/ground-window.js'

test('The close ground texture moves in whole texels and always contains the fade', () => {
  assert.ok(fadeEnd > fadeStart && fadeStart > 0)
  for (const compact of [false, true]) {
    const scale = windowSize(compact) / span
    let ox = 0,
      oz = 0,
      updates = 0
    for (let i = 0; i < 10241; i++) {
      const x = Math.sin(i * 0.00072) * 140,
        z = Math.cos(i * 0.00096) * 88
      const center = windowOrigin(x, z, ox, oz)
      if (center) {
        const [a, b] = center
        assert.ok(Number.isInteger((a - ox) * scale) && Number.isInteger((b - oz) * scale))
        ox = a
        oz = b
        updates++
      }
      assert.equal(windowOrigin(x, z, ox, oz), null)
      assert.ok(Math.max(Math.abs(ox - x), Math.abs(oz - z)) + fadeEnd < span / 2)
    }
    assert.ok(updates > 20 && updates < 300)
  }
})

test('The lawn slabs hold their spacing around bends and skip intersecting paths', () => {
  const joints = slabJoints(paths)
  const center = joints.filter((p) => p.id === 3)
  for (const x of [31.39, 32.92, 34.47, 35.97, 37.46]) {
    assert.ok(center.some((p) => Math.abs(p.x - x) < 0.04))
  }
  for (const x of [28.97, 39.72]) assert.ok(center.every((p) => Math.abs(p.x - x) > 0.9))
  for (const [i, p] of joints.entries()) {
    assert.ok(paths[p.id].width > 0)
    for (let j = 0; j < i; j++) assert.ok(Math.hypot(p.x - joints[j].x, p.z - joints[j].z) > 0.5)
  }
})

test('The side returns blend into the three semicircular steps without hidden drops', () => {
  for (const side of [-1, 1]) {
    for (const [z, y] of [
      [8, 2],
      [8.42, 1],
      [8.665, 0],
    ])
      assert.equal(surface(0.1, z * side), courtHeights[y])
    for (let x = -2.3; x < 0.54; x += 0.044) {
      for (let z = 7.81; z < 9.31; z += 0.044) {
        const v = z * side
        if (blocked(x, v)) continue
        const y = surface(x, v)
        for (const [dx, dz] of [
          [0.13, 0],
          [0, 0.13],
          [0.092, 0.091],
          [-0.092, 0.091],
        ]) {
          if (!blocked(x + dx, v + dz * side))
            assert.ok(Math.abs(surface(x + dx, v + dz * side) - y) < 0.225, [x, v, dx, dz])
        }
      }
    }
  }
})

test('Pine and Whittington have distinct patterns and unobstructed crossings', () => {
  for (const [index, count, ladder] of [
    [2, 9, false],
    [3, 7, true],
  ]) {
    const [x, z, a, len, , n, bar, paint, side] = crossings[index]
    assert.equal(n, count)
    assert.equal(Boolean(side), ladder)
    assert.ok(paint <= len && bar < paint / (n + 1))
    for (let v = -len / 2; v < len / 2; v += 0.09) {
      assert.equal(blocked(x + v * Math.sin(a), z + v * Math.cos(a)), false, [x, z, v])
    }
  }
})

test('Walks to either Whittington sidewalk cross the avenue on stripes in both directions', () => {
  const from = [5, 7, 10].map((i) => [sites[i], navigatorTo(sites[i])])
  for (const [x, z] of [
    [157.6, -83.67],
    [154.6, 14.05],
    [159.8, 76],
    [152.02, -32.662],
  ]) {
    assert.equal(blocked(x, z), false)
    const { tx, tz } = avenueView(x, z)
    const yaw = Math.atan2(tx - x, tz - z)
    assert.ok(Math.abs(arrivalHeading(x, z, yaw, true) - yaw) < 0.26)
    const pin = { x, z },
      toPin = navigatorTo(pin)
    for (const [goal, toSite] of from) {
      for (const route of [toSite(pin), toPin(goal)]) {
        let across = false
        assert.ok(route.length > 1)
        for (let i = 1; i < route.length; i++) {
          const a = route[i - 1],
            b = route[i],
            count = Math.ceil(dist(a, b) * 20)
          assert.ok(clear(a, b))
          for (let j = 0; j < count; j++) {
            const u = a.x + ((b.x - a.x) * j) / count,
              v = a.z + ((b.z - a.z) * j) / count
            if (roadEdge(u, v) >= 0) continue
            if (crossingAt(u, v)) {
              if (u > 143) across = true
            } else {
              // Whittington Place has a short unpainted connection at
              // either end of the island walk. It is a separate road.
              assert.ok(placeDistance(u, v) < 0 && placeGap(u, v) && avenueDistance(u, v) > 0, [
                goal.name,
                u,
                v,
              ])
            }
          }
        }
        assert.ok(across)
      }
    }
  }
})

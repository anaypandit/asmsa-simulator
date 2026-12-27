import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { lowCover, columns, rows } from '../src/brush-data.js'
import { bankCover } from '../src/brush.js'
import { inflate } from '../src/elevation.js'
import { blocked, sites, surface } from '../src/campus.js'
import {
  pineBankWalk,
  pineStripes,
  officeCrossing,
  pineInlet,
  sidewalkOffset,
  pineRoadEdge,
} from '../src/pine-street.js'
import { stoneBuilding, stoneRoof, pineEdges } from '../src/pine-stone.js'
import { crossingAt, navigatorTo, roadEdge, clear } from '../src/route.js'

test('The two March height grids remain registered and leave the Pine sidewalk clear', () => {
  const data = inflate(lowCover)
  assert.equal(data.length, columns * rows + 320)
  assert.equal(
    createHash('sha256').update(data).digest('hex'),
    '776503a362bbe80897db86546b046e47616c6259a9332bbd7d3bd1cd8dbc5934',
  )
  assert.equal(data.slice(0, columns * rows).filter(Boolean).length, 1124)
  assert.equal(data.slice(columns * rows).filter(Boolean).length, 134)
  for (const p of bankCover()) {
    assert.ok(p.h > 0 && p.h <= 5.6 + 1e-6)
    if (p.strip) continue
    assert.ok(sidewalkOffset(p.x, p.z) > p.r)
    if (p.h > 1) assert.equal(blocked(p.x, p.z, 0.16), true)
  }
  for (let i = 1; i < pineBankWalk.length; i++) {
    const [x, z] = pineBankWalk[i - 1],
      [u, v] = pineBankWalk[i]
    assert.equal(clear({ x, z }, { x: u, z: v }, 0.6), true)
    for (let t = 0; t <= 1; t += 0.01) {
      const a = x + (u - x) * t,
        b = z + (v - z) * t
      assert.ok(pineRoadEdge(a, b) > 0.82)
      // The final slab runs to the Pine Terrace crossing.
      assert.ok(roadEdge(a, b) > (a > 48 ? 0.43 : 0.81))
      assert.ok(Math.abs(surface(a, b + 0.6) - surface(a, b - 0.6)) < 0.103)
    }
  }
})

test('The fourteen observed parking intervals are clear and the stone outbuilding has a solid body', () => {
  assert.equal(pineStripes.length, 15)
  for (let j = 1; j < pineStripes.length; j++) {
    const [x, z] = pineStripes[j],
      [a, b] = pineStripes[j - 1]
    assert.ok(Math.abs(x - a - 2.784) < 1e-6)
    assert.equal(blocked((x + a) / 2, (z + b) / 2), false)
  }
  assert.equal(blocked(stoneBuilding.x, stoneBuilding.z), true)
  assert.ok(stoneRoof.w > stoneBuilding.w && stoneRoof.d > stoneBuilding.d)
  assert.ok(Math.abs(stoneRoof.y + stoneRoof.h - 2.326) < 1e-6)
})

test('Routing uses the six-bar crossing at the same angle as the painted bars', () => {
  const [x, z, a, , w, n, bar, span] = officeCrossing
  assert.equal(n, 6)
  assert.ok(Math.abs(span / n - 1.2445) < 1e-6)
  assert.ok(w > 1.5 && bar < span / n)
  for (let t = -5; t < 5; t += 0.1) assert.equal(blocked(x + t * Math.sin(a), z + t * Math.cos(a)), false)
  const back = navigatorTo(sites[0])
  for (const [x, z] of [
    [-32, 58.2],
    [1, 61.43],
    [14, 63.2],
    [38, 63.16],
  ]) {
    const pin = { x, z }
    for (const path of [back(pin), navigatorTo(pin)(sites[0])]) {
      let across = false
      for (let i = 1; i < path.length; i++) {
        const a = path[i - 1],
          b = path[i]
        for (let t = 0; t < 1; t += 0.03) {
          const u = a.x + t * (b.x - a.x),
            v = a.z + t * (b.z - a.z)
          if (roadEdge(u, v) >= -0.1) continue
          assert.equal(crossingAt(u, v), true, [u, v].join(','))
          across = true
        }
      }
      assert.equal(across, true)
    }
  }
})

test('Both Administration driveways meet the asphalt without crossing a raised curb', () => {
  let count = 0
  pineEdges({
    shape() {},
    poly() {},
    beam(a, b, w) {
      if (Math.abs(w - 0.148) > 0.0001) return
      count++
      const x = (a[0] + b[0]) / 2,
        z = (a[2] + b[2]) / 2
      assert.ok(x < 8.38 || x > 29.1 || z < 51 || z > 54, 'curb through driveway at ' + x)
    },
  })
  assert.ok(count > 10)
  for (let x of [11, 14, 16, 24, 26, 27, 28]) {
    const a = { x, z: 55 },
      b = { x, z: 48.8 }
    assert.ok(clear(a, b) && clear(b, a))
  }
  assert.ok(!blocked(pineInlet.x, pineInlet.z))
})

import test from 'node:test'
import assert from 'node:assert/strict'
import { buildings, sites, blocked, world } from '../src/campus.js'
import { cabAxis, local } from '../src/layout.js'
import { besideBuilding, siteOf } from '../src/landmark.js'
import { areaAt, pinView } from '../src/places.js'
import { officeDecks } from '../src/office-stair.js'
import { siteAt } from '../src/orbit.js'

test('A ground pin on the Administration approach faces the flight and keeps the glass door at the top', () => {
  for (const v of [-9.3, -7.45, -6.17, ...officeDecks.map(([a, b]) => (a + b) / 2)]) {
    const [x, z] = world(cabAxis, 13.36, v)
    const pin = pinView(x, z)
    assert.equal(pin.area, areaAt(x, z))
    if (v > 2.0828) {
      assert.equal(pin.area, 'Administration landing')
      assert.ok(pin.pitch > 0)
      continue
    }
    assert.equal(pin.area, 'Administration stair')
    assert.ok(pin.pitch < 0)
    const [u, target] = local(cabAxis, pin.tx, pin.tz)
    assert.ok(Math.abs(u - 13.36) < 0.01 && target > v)
    assert.ok(Math.abs(pin.heading - cabAxis.a) < 0.003)
  }
})

test('Walking beside a wall does not report the building across the lawn', () => {
  let checks = 0
  const seen = new Set()
  for (const b of buildings) {
    assert.ok(siteOf(b))
    for (const edge of [-1, 1, -2, 2]) {
      const front = Math.abs(edge) === 1,
        span = front ? b.w : b.d,
        sign = Math.sign(edge)
      for (let d = 0.5; d < span; d += 0.5) {
        const u = front ? d - b.w / 2 : sign * (b.w / 2 + 1.06)
        const v = front ? sign * (b.d / 2 + 1.06) : d - b.d / 2
        const [x, z] = world(b, u, v)
        if (blocked(x, z)) continue
        const site = besideBuilding(x, z)
        // Ignore samples near a corner inside a neighboring footprint's catchment.
        if (!site || (siteOf(b) !== site && siteOf(b) !== sites[9])) continue
        const area = areaAt(x, z)
        const tagged = sites.find((s) => s.name === area)
        if (tagged && tagged !== sites[9]) assert.equal(tagged, site, area + ' near ' + site.name)
        assert.ok(pinView(x, z).area.includes(area), area + ' at ' + [x, z])
        checks++
        seen.add(site.id)
      }
    }
  }
  assert.ok(checks > 2100)
  assert.deepEqual(
    [...seen].sort((a, b) => a - b),
    [0, 1, 2, 3, 4, 5, 6, 7, 10],
  )
  for (const i of [0, 1, 2, 3, 4, 5, 6, 7, 10]) {
    const s = sites[i]
    const b = buildings.find((b) => siteOf(b) === s && siteAt(b.x, b.z) === s)
    assert.ok(b, s.name + ' roof')
  }
})

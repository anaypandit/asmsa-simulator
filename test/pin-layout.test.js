import { test } from 'node:test'
import assert from 'node:assert/strict'
import { sites, home } from '../src/campus.js'
import { arrangePins } from '../src/pin-layout.js'

test('All landmark pins stay visible on the compact and full maps, including after a visit', () => {
  for (let w = 197; w <= 530; w += 3)
    for (const [middle, width] of [
      [-49, 463],
      [-115, 596],
    ]) {
      const h = Math.round((w * 960) / 1320),
        unit = w / width
      const r = w < 406 ? 13 : 15
      const point = (x, z) => ({ x: w * 0.5 + (x - middle) * unit, y: h * 0.5 + (z - 4) * unit })
      const anchors = sites.map((s) => {
        const { x: X, y: Y } = point(s.tx, s.tz)
        return { id: s.id, X, Y }
      })
      const bar = 20 + 50 * unit
      const pad = { x: w < 300 ? 99 : 117, y: h - (w < 300 ? 37 : 48) }
      for (const player of [home, ...sites]) {
        const walker = point(player.x, player.z)
        const pins = arrangePins(anchors, w, h, r, pad, walker, bar)
        assert.equal(pins.length, sites.length)
        for (const a of pins) {
          assert.ok(a.x >= r && a.x <= w - r && a.y >= r && a.y <= h - r)
          assert.ok(a.x >= bar + r - 0.01 || a.y >= 28 + r - 0.01)
          assert.ok(a.x <= w - 37 - r + 0.01 || a.y >= 36 + r - 0.01)
          assert.ok(a.x >= pad.x + r - 0.01 || a.y <= pad.y - r + 0.01)
          assert.ok(Math.hypot(a.x - walker.x, a.y - walker.y) > r + 8)
          for (const b of pins) if (a !== b) assert.ok(Math.hypot(a.x - b.x, a.y - b.y) >= 2 * r - 1)
        }
      }
    }
})
test('Zooming leaves out-of-view sites hidden and anchors an isolated site exactly', () => {
  const points = [
    { X: -1, Y: 150 },
    { X: 100, Y: 250 },
    { X: 320, Y: 220, id: 0 },
    { X: 501, Y: 120 },
  ]
  const result = arrangePins(points, 500, 240, 15, { x: 105, y: 206 }, null, 65)
  assert.deepEqual(result, [{ ...points[2], x: 320, y: 220 }])
})

import test from 'node:test'
import assert from 'node:assert/strict'
import { sites, home } from '../src/campus.js'
import { planScale, targetAt, shortName } from '../src/overhead.js'

test('overhead landmarks stay tappable across zoom, portrait and landscape', () => {
  for (const [w, h] of [
    [320, 568],
    [390, 844],
    [844, 390],
    [1440, 900],
    [1967, 1080],
  ]) {
    for (const zoom of [2.6, 4.16, 6, 9.9, 10]) {
      const scale = planScale(w, h, zoom)
      for (const site of sites) {
        const p = { x: site.tx - w * 0.22 * scale, z: site.tz + h * 0.18 * scale }
        const point = targetAt(w, h, w * 0.72, h * 0.32, p, zoom)
        assert.equal(point.site?.id, site.id)
        assert.ok(Math.hypot(point.x - site.tx, point.z - site.tz) < 1e-9)
        const alt = targetAt(2 * w, 2 * h, w * 1.44, h * 0.64, p, zoom)
        assert.equal(alt.site?.id, site.id)
        assert.equal(targetAt(w, h, w * 0.72 + 11, h * 0.32 - 5, p, zoom).site?.id, site.id)
      }
    }
  }
})
test('bare paths retain exact tap positions while building footprints select their entrance', () => {
  const plan = (x, z) => targetAt(900, 600, 450 + x * 10, 300 + z * 10, { ...home, x: 0, z: 0 }, 4)
  assert.deepEqual(plan(24, 0), { x: 24, z: 0, site: null })
  assert.equal(plan(-7.4, 9).site, null)
  assert.equal(plan(-12, 9).site?.id, 0)
  assert.equal(plan(119, 82).site?.id, 5)
  const names = sites.map((s) => shortName(s.name))
  assert.ok(
    names.every((s) => s.length <= 19),
    names,
  )
  assert.equal(new Set(names).size, sites.length)
})

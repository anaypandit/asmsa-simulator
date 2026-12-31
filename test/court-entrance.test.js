import test from 'node:test'
import assert from 'node:assert/strict'
import { blocked, bins, lamps, home } from '../src/campus.js'
import { walkFov, courtyardPitch } from '../src/camera.js'
import { preferences } from '../src/options.js'
import { capHeight, firstCap, stairCaps, turnLevel, upper } from '../src/terraces.js'
import { towerWalls } from '../src/tower-walls.js'
import { planterLight, courtyardBin, binLid, lampLens } from '../src/apron-fixtures.js'

test('Courtyard starts at walking pace with the tower roof in view at eye level', () => {
  const open = (raw) => preferences({}, false, () => ({ getItem: () => raw })).prefs
  const initial = open(null)
  assert.ok(initial.eye && initial.walk)
  const saved = open('{"walk":false,"eye":false}')
  assert.ok(saved.remember && !saved.eye && !saved.walk)
  const rise = Math.atan2(22.59 - 1.62, home.x - 0.12)
  let last = 80
  for (let w = 320; w < 3500; w++) {
    const f = walkFov(w / 900)
    assert.ok(f >= 59.99 && f <= 78.01 && f <= last + 0.0001)
    if (w > 320) assert.ok(last - f < 0.04)
    assert.ok(0.095 - courtyardPitch + (f * Math.PI) / 360 > rise + 0.03)
    assert.ok(walkFov(w / 900, 2) < f)
    last = f
  }
})
test('Twin switchbacks have separate ascending and descending caps with a level turn', () => {
  assert.ok(capHeight(0, 8) > 206 + upper + 1)
  assert.ok(capHeight(1, 8) < 208.5)
  for (let i = 0; i < 2; i++) {
    const { slope, start, stop } = stairCaps[i]
    assert.ok(Math.abs(capHeight(i, stop) - 206 - turnLevel - 1.13) < 0.06)
    for (let z = 5.51; z < 20.7; z += 0.071) {
      assert.equal(capHeight(i, z), capHeight(i, -z))
      assert.equal(capHeight(i, z), capHeight(i, Math.max(start, Math.min(stop, z))))
      if (z > start && z + 0.1 < stop)
        assert.ok(Math.abs(capHeight(i, z + 0.1) - capHeight(i, z) - 0.1 * slope) < 0.0001)
    }
  }
  for (const [x, h] of [
    [-4.9, 208.38],
    [-4.47, 208.39],
    [-4.28, 208.28],
    [-3.86, 208.19],
    [-3.5, 208.06],
  ]) {
    assert.ok(Math.abs(firstCap(x) - h) < 0.072)
  }
})
test('The tower landing rails clear the walking line and the wall top is continuous', () => {
  for (const s of [-1, 1]) {
    let bars = 0,
      guards = 0
    const frame = {
      bar(a, b, w) {
        assert.ok([...a, ...b, w].every(Number.isFinite))
        if (w < 0.06) {
          for (const [x, z] of [a, b]) {
            assert.ok(Math.min(Math.abs(x + 6.04), Math.abs(x + 8.45)) > 0.64)
            assert.ok(z * s >= 7.7 && z * s < 18.24)
          }
          bars++
        }
      },
      face(points) {
        assert.ok(points.flat().every(Number.isFinite))
      },
      box(left, right, front, back, bottom, top) {
        assert.ok(left < right && front < back && bottom < top)
        if (front * s > 20.65 && right - left > 3 && bottom > 210.14) guards++
      },
    }
    towerWalls(frame, s, 'brick', 'base', 'band')
    assert.ok(bars >= 30)
    assert.equal(guards, 9)
  }
})
test('The lamp and bin sit at the fitted heights and leave the path open', () => {
  const lamp = lamps.find((v) => v[4] === 'planter'),
    bin = bins.find((v) => v[2] === 'court')
  assert.ok(blocked(lamp[0], lamp[1]) && blocked(bin[0], bin[1]))
  assert.ok(!blocked(-1.13, 10.3, 0.4) && !blocked(1.44, 5.21, 0.4))
  const art = { shape: () => {}, beam: () => {}, poly: (p) => heights.push(...p.map((x) => x[1])) }
  const heights = []
  courtyardBin(art, 0, 0, 0)
  assert.equal(Math.max(...heights), binLid)
  heights.length = 0
  planterLight(art, 0, 0, 0)
  assert.ok(heights.some((y) => Math.abs(y - lampLens) < 0.025))
})

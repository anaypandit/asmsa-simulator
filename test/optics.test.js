import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { PerspectiveCamera, Vector3 } from 'three'
import { viewpoints, setViewpoint } from '../src/viewpoints.js'
import { focusParameters, sceneScale } from '../src/lens.js'

test('The photographic focus plane follows the median depth of each set of building points', () => {
  const rows = readFileSync(new URL('../docs/view-control.csv', import.meta.url), 'utf8')
    .trim()
    .split(/\r?\n/)
    .slice(1)
    .map((row) => row.split(','))
  const camera = new PerspectiveCamera(60, 1, 0.071, 3300)
  assert.equal(viewpoints.filter((v) => v.optics).length, 5)
  for (const v of viewpoints) {
    const [sx, sz, half] = v.shadows
    const pts = rows.filter((r) => r[0] === v.code).map((r) => r.slice(2, 5).map(Number))
    for (const [axis, centre] of [
      [0, sx],
      [2, sz],
    ]) {
      const line = pts.map((r) => r[axis])
      assert.ok(Math.abs((Math.min(...line) + Math.max(...line)) / 2 - centre) < 0.051, v.code)
    }
    for (const [x, y, z] of pts) assert.ok(Math.hypot(x - sx, y, z - sz) < half - 12, v.code)
    setViewpoint(camera, v)
    camera.updateMatrixWorld()
    const [gain, focus] = focusParameters(v, camera, v.lens[1])
    if (!v.optics) {
      assert.deepEqual([gain, focus], [0, 0])
      continue
    }
    const d = rows
      .filter((a) => a[0] === v.code)
      .map(([, , x, y, z]) => -new Vector3(+x, +y, +z).applyMatrix4(camera.matrixWorldInverse).z)
      .sort((a, b) => a - b)
    const median = (d[Math.floor(d.length / 2)] + d[Math.floor((d.length - 1) / 2)]) / 2
    assert.ok(Math.abs(median - 1 / focus) < 0.051, v.code)
    assert.ok(gain > 0)
    const [mm, m] = v.optics
    const px = v.lens[2]
    const radius = (d) => gain * Math.abs(1 / d - focus)
    assert.equal(radius(m), 0)
    const f = mm / 1000
    assert.ok(
      Math.abs(radius(5) - (px * 0.5 * (f / v.exposure[0]) * Math.abs(5 - m)) / (5 * (m - f))) < 1e-5,
    )
    setViewpoint(camera, v, { scale: 2 })
    assert.ok(Math.abs(focusParameters(v, camera, v.lens[1])[0] - gain * 2) < 1e-5)
  }
  assert.deepEqual(focusParameters(null, camera, 900), [0, 0])
})

test('Large desktops and tablets retain the full outdoor lighting pass', () => {
  for (const [w, h, dpr] of [
    [1512, 982, 2],
    [393, 852, 3],
    [1440, 900, 1],
    [1920, 1080, 2],
    [1024, 1366, 2],
    [3440, 1440, 1],
    [3840, 2160, 2],
  ]) {
    for (const compact of [true, false]) {
      const s = sceneScale(w, h, dpr, compact ? 1.22 : 1.68, compact)
      assert.ok(s > 0 && s <= dpr)
      assert.ok(Math.floor(s * w) * Math.floor(s * h) <= (compact ? 1560000 : 3024000))
      if (w === 1440 && !compact) assert.equal(s, 1)
    }
  }
})

test('Only small gallery frames draw extra samples for thin classroom details', () => {
  for (const [w, h] of [
    [151, 227],
    [223, 335],
    [362, 243],
    [511, 340],
  ]) {
    const ratio = sceneScale(w, h, 1, 1.22, true, true)
    assert.ok(ratio > 1.4 && ratio <= 3)
    assert.ok(Math.floor(w * ratio) * Math.floor(h * ratio) <= 438000)
    assert.ok(sceneScale(w, h, 1, 0.8, true, true) < ratio)
    assert.equal(sceneScale(w, h, 1, 1.22, true), 1)
  }
  assert.equal(sceneScale(1440, 900, 1, 1.68, false, true), 1)
  assert.equal(sceneScale(1440, 900, 2, 1.68, false, true), sceneScale(1440, 900, 2, 1.68, false))
})

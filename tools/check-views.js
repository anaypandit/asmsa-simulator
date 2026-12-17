// Reproject the recorded control points with the production camera math.
// The observations constrain the fit itself, so this measures registration
// at the chosen corners, not independent real-world positional accuracy.
import { readFileSync } from 'node:fs'
import { strict as assert } from 'node:assert'
import { PerspectiveCamera, Vector3 } from 'three'
import { viewpoints, setViewpoint } from '../src/viewpoints.js'
const controls = readFileSync(new URL('../docs/view-control.csv', import.meta.url), 'utf8')
  .trim()
  .split(/\r?\n/)
  .slice(1)
  .map((row) => row.split(','))
const camera = new PerspectiveCamera(60, 1, 0.071, 3300)
function quantile(values, q) {
  const i = (values.length - 1) * q
  const t = i - Math.floor(i)
  return values[Math.floor(i)] * (1 - t) + values[Math.ceil(i)] * t
}
let n = 0
const widths = []
console.log('View        Points    Median px   P90 px   Max px  Median % of width')
for (const shot of viewpoints) {
  const [w, h] = shot.lens
  setViewpoint(camera, shot)
  camera.updateMatrixWorld()
  const errors = []
  for (const [view, id, x, y, z, i, j] of controls) {
    if (view !== shot.code) continue
    assert.equal(+id, errors.length + 1)
    const pt = new Vector3(+x, +y, +z).project(camera)
    assert.ok(pt.z > 0 && pt.z < 1 && +i >= 0 && +i < w && +j >= 0 && +j < h, view + ' ' + id)
    const d = Math.hypot((1 + pt.x) * 0.5 * w - i, (1 - pt.y) * 0.5 * h - j)
    assert.ok(Number.isFinite(d))
    errors.push(d)
    widths.push(d / w)
  }
  assert.ok(errors.length > 0)
  n += errors.length
  errors.sort((a, b) => a - b)
  const median = quantile(errors, 0.5)
  console.log(
    shot.code.padEnd(12),
    String(errors.length).padStart(5),
    ...[median, quantile(errors, 0.9), errors.at(-1), (100 * median) / w].map((v, i) =>
      v.toFixed(i === 3 ? 3 : 2).padStart(i === 0 ? 12 : 8),
    ),
  )
}
assert.equal(controls.length, n)
widths.sort((a, b) => a - b)
console.log(
  n,
  'points. Median error as a fraction of image width',
  (quantile(widths, 0.5) * 100).toFixed(3) + '%.',
)

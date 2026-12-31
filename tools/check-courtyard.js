// Image-space registration check for the planter light and bin. Heights
// and offsets are estimates of features fitted in both photographs.
// Uses the public images' pixel coordinates, not their image files.
import { PerspectiveCamera, Vector3 } from 'three'
import { strict as assert } from 'node:assert'
import { bins, lamps, surface } from '../src/campus.js'
import { setViewpoint, viewpoints } from '../src/viewpoints.js'
import { lampLens, binLid } from '../src/apron-fixtures.js'
const [lampX, lampZ] = lamps.find((q) => q[4] === 'planter')
const [binX, binZ] = bins.find((q) => q[2] === 'court')
const lightBase = surface(lampX, lampZ),
  binBase = surface(binX, binZ)
const readings = [
  ['Lamp base', lampX, lightBase, lampZ, [1649.4, 708.5], [909.8, 744.8]],
  ['Lamp lens', lampX, lightBase + lampLens, lampZ, [1649.8, 654.6], [909.4, 683]],
  ['Bin base', binX, binBase, binZ, [1775, 709.3], [928.7, 751.6]],
  ['Bin cover', binX, binBase + binLid, binZ, [1775, 688.4], [928.7, 723.6]],
]
const camera = new PerspectiveCamera()
for (const [code, w, h, n] of [
  ['panorama', 3742, 1500, 4],
  ['courtyard', 1500, 1000, 5],
]) {
  const shot = viewpoints.find((v) => v.code === code)
  setViewpoint(camera, shot)
  camera.updateMatrixWorld()
  const errors = []
  for (const row of readings) {
    const [label, x, y, z] = row,
      [u, v] = row[n]
    const p = new Vector3(x, y, z).project(camera)
    const d = Math.hypot((1 + p.x) * 0.5 * w - u, (1 - p.y) * 0.5 * h - v)
    assert.ok(p.z < 1 && p.z > 0 && d < 4, code + ' ' + label + ' reprojection ' + d)
    errors.push(d)
    console.log(code, label, d.toFixed(2), 'px')
  }
  errors.sort((a, b) => a - b)
  console.log(code, 'median', ((errors[1] + errors[2]) / 2).toFixed(2), 'max', errors[3].toFixed(2), 'px')
}

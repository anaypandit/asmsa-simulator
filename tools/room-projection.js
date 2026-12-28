// Project the finished model through the camera lens used by the
// reference view. Distances are in pixels at its native render width.
import assert from 'node:assert/strict'
import { PerspectiveCamera, Vector3 } from 'three'
import { indoorViews, photoPlace } from '../src/interior/viewpoints.js'
import { setViewpoint } from '../src/viewpoints.js'

export function roomProjection(code, width, mark, alternate, details = false) {
  const view = indoorViews.find((q) => q.code === code)
  const shot = alternate ? { ...view, ...alternate } : view
  const { model, nav, room } = photoPlace(shot)
  const camera = new PerspectiveCamera(60, 1, 0.02, 200)
  setViewpoint(camera, shot)
  camera.updateMatrixWorld()
  const [w, h] = shot.lens
  const pieces = model.pieces.filter((p) => p.room === room.id)
  const select = (match) => {
    const result = pieces.filter(match)
    assert.equal(result.length, 1, code + ' ' + String(match))
    return result[0]
  }
  const deviations = []
  function project({ x, y, z }) {
    const pt = new Vector3(x, y, z).project(camera)
    assert.ok(pt.z > 0 && pt.z < 1)
    return [(1 + pt.x) * 0.5 * width, ((1 - pt.y) * 0.5 * h * width) / w]
  }
  function record(name, [x, y], u, v) {
    const dx = ((x - u) * w) / width
    const dy = ((y - v) * w) / width
    const error = Math.hypot(dx, dy)
    assert.ok(Number.isFinite(error))
    if (details) console.log(name.padEnd(28), dx.toFixed(1), dy.toFixed(1), error.toFixed(1))
    deviations.push(error)
  }
  const at = (name, p, u, v) => record(name, project(p), u, v)
  // A rail disappearing behind someone in a photo has no visible end
  // to mark. Measure across its visible edge, without extrapolating it.
  function trace(name, path, marks) {
    const xy = path.map(project)
    for (const [u, v] of marks) {
      let nearest,
        distance = Infinity
      for (let i = 1; i < xy.length; i++) {
        const [x, y] = xy[i - 1],
          dx = xy[i][0] - x,
          dy = xy[i][1] - y
        const t = Math.min(1, Math.max(0, ((u - x) * dx + (v - y) * dy) / (dx * dx + dy * dy)))
        const q = [x + t * dx, y + t * dy]
        const e = Math.hypot(u - q[0], v - q[1])
        if (e < distance) {
          nearest = q
          distance = e
        }
      }
      record(name, nearest, u, v)
    }
  }
  mark({ model, room, nav, at, trace, select, pieces })
  deviations.sort((a, b) => a - b)
  const n = deviations.length
  const median = (deviations[Math.floor(n / 2)] + deviations[Math.floor((n - 1) / 2)]) / 2
  return { n, w, median, maximum: deviations.at(-1) }
}

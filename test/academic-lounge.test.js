import assert from 'node:assert/strict'
import test from 'node:test'
import { PerspectiveCamera, Vector3 } from 'three'
import { cameraRay } from '../src/camera.js'
import { setViewpoint } from '../src/viewpoints.js'
import { focusParameters } from '../src/focus.js'
import { chairSide } from '../src/interior/armchair.js'
import { indoorViews, photoPlace } from '../src/interior/viewpoints.js'

const shot = indoorViews.find((v) => v.code === 'study')
const { nav, model, p } = photoPlace(shot)
const inRoom = (o) => o.room === shot.room

test('The study group leaves passages to the displays, windows, studios and other floors', () => {
  const start = nav.targets.get(shot.room)
  assert.ok(nav.cameraLength({ ...start, y: 1.2 }, cameraRay(start.yaw, start.pitch), 3) > 2.3)
  for (const [u, v] of [
    [1.15, 0.88],
    [1, 3.68],
    [3.75, 4.175],
    [4.587, 2.005],
    [6.237, 0.775],
  ]) {
    const goal = { x: 1.15 - u, z: 12.55 - v }
    assert.ok(nav.open(goal.x, goal.z, 0.3))
    assert.ok(nav.route(start, goal).length > 0)
  }
  for (const id of ['a3-art', 'a3-drawing', 'a3-japanese', 'east-stair3', 'crossing3']) {
    const end = nav.targets.get(id)
    assert.ok(end && nav.route(p, end).length > 0, id)
  }
  const windows = model.windows.filter(inRoom)
  assert.equal(windows.length, 2)
  const seats = model.seats.filter(inRoom)
  assert.equal(seats.length, 5)
  const high = model.pieces.find((q) => inRoom(q) && q.kind === 'cylinder' && q.w > 0.9)
  for (const window of windows) assert.ok(window.base > high.y + high.h / 2)
})

test('Piped lounge arms fit the chair on both graphics settings', () => {
  const parts = model.pieces.filter(inRoom)
  assert.equal(parts.filter((o) => o.kind === 'armrest').length, 6)
  assert.equal(parts.filter((o) => o.kind === 'welt').length, 12)
  for (const compact of [true, false])
    for (const seam of [true, false]) {
      const g = chairSide(seam, compact)
      g.computeBoundingBox()
      const { min, max } = g.boundingBox
      assert.ok(min.toArray().every((t) => t >= -0.502))
      assert.ok(max.toArray().every((t) => t <= 0.502))
      assert.ok(g.attributes.normal.array.every(Number.isFinite))
      g.dispose()
    }
})

test('The focus plane goes through the near reader and zoom scales the lens blur', () => {
  const camera = new PerspectiveCamera(60, 1, 0.038, 184)
  const seats = model.seats.filter(inRoom)
  let first
  for (const scale of [1, 2]) {
    setViewpoint(camera, shot, { scale, u: 0.5, v: 0.5 })
    camera.updateMatrixWorld(true)
    const [gain, focus] = focusParameters(shot, camera, shot.lens[1])
    const atSeat = (s) => new Vector3(s.x, 1.22, s.z).applyMatrix4(camera.matrixWorldInverse)
    const blur = (s) => gain * Math.abs(-1 / atSeat(s).z - focus)
    assert.ok(blur(seats[3]) < 0.44 * scale)
    assert.ok(blur(seats[0]) > 2.5 * scale)
    if (first) assert.ok(Math.abs(gain - 2 * first) < 0.0001)
    first = gain
  }
})

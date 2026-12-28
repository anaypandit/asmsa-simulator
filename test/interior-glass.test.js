import assert from 'node:assert/strict'
import test from 'node:test'
import { PerspectiveCamera, Vector2, Vector3, Vector4, Frustum, Matrix4 } from 'three'
import { groupedPanes, reflectedRoom } from '../src/interior/pane.js'
import { indoorViews, photoPlace } from '../src/interior/viewpoints.js'
import { reflectedCamera } from '../src/interior/mirrors.js'
const shot = (code) => photoPlace(indoorViews.find((p) => p.code === code))
const cafe = shot('dining').model
test('All of the café courtyard panes project into one continuous reflection', () => {
  const bands = groupedPanes(cafe).filter((p) => p.room === 'cafe')
  const band = bands.find((p) => p.a > 1.55 && p.a < 1.59)
  assert.ok(band && band.count >= 7)
  assert.ok(band.w > 14.7 && band.h > 8.12)
  const camera = new PerspectiveCamera()
  for (const v of [
    [-33, 1.6, 2.1],
    [-38.58, 2.523, -4.996],
  ]) {
    assert.ok(reflectedCamera(camera, new Vector3(...v), band))
    for (const p of cafe.pieces) {
      if (p.room !== band.room || !p.mat?.startsWith('view ') || Math.abs(p.a - band.a) > 0.001) continue
      for (const i of [-0.5, 0.5])
        for (const j of [-0.5, 0.5]) {
          const x = p.x + band.c * i * p.w,
            z = p.z - band.s * i * p.w,
            y = p.y + p.h * j
          const at = new Vector3(x, y, z).project(camera)
          const u = 0.5 - (x * band.c - z * band.s - band.u) / band.w
          const w = 0.5 + (y - band.y) / band.h
          assert.ok(u >= 0 && u <= 1 && w >= 0 && w <= 1)
          assert.ok(Math.abs((1 + at.x) / 2 - u) < 1e-6 && Math.abs((1 + at.y) / 2 - w) < 1e-6)
        }
    }
  }
})

test('Reflections clip their own pane, yield to mirrors and release the extra texture', () => {
  const camera = new PerspectiveCamera(62, 1.7, 0.038, 175)
  camera.position.set(14.2, 1.608, -2.642)
  camera.updateMatrixWorld()
  const clip = new Frustum().setFromProjectionMatrix(
    new Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse),
  )
  const { model, room } = shot('suite')
  const rooms = new Set([room.id])
  const wall = { value: new Vector4() },
    frame = { value: new Vector4() },
    pane = { value: null }
  const glazing = { wall, frame, pane, time: 0, photograph: true }
  const day = new Vector2(1, 1)
  assert.equal(reflectedRoom({}, model, { day }, reflectedCamera), undefined)
  const window = reflectedRoom({}, model, { glazing, day }, reflectedCamera)
  let n = 0,
    target,
    disposed = false
  const renderer = {
    getRenderTarget: () => null,
    setRenderTarget(t) {
      target = t
    },
    render(scene, eye) {
      assert.ok(target)
      assert.equal(pane.value, null)
      assert.equal(wall.value.w, -1)
      assert.ok(new Vector3(14.2, 1.6, -4.9).project(eye).z < -1)
      assert.ok(new Vector3(14.2, 1.6, -4.82).project(eye).z > -1)
      if (!n)
        target.addEventListener('dispose', () => {
          disposed = true
        })
      n++
    },
  }
  const draw = (time, mirrors = false) => {
    glazing.time = time
    window.collect(camera, rooms, clip, mirrors)
    if (window.visible()) window.draw(renderer, camera)
  }
  draw(0)
  assert.equal(n, 1)
  assert.ok(wall.value.w > 0.99 && pane.value)
  assert.equal(target, null)
  draw(0.012)
  assert.equal(n, 1)
  day.set(0, 0)
  draw(0.018)
  assert.equal(n, 2)
  draw(0.024, true)
  assert.equal(pane.value, null)
  assert.equal(wall.value.w, 0)
  draw(0.028)
  assert.ok(wall.value.w > 0.99 && pane.value)
  draw(0.12)
  assert.equal(n, 3)
  glazing.photograph = false
  draw(0.127)
  assert.equal(n, 4)
  window.dispose()
  assert.equal(pane.value, null)
  assert.ok(disposed)
})

test('The café and library reflect opposite sides of the same interior glazing', () => {
  for (const [code, room, side] of [
    ['cafe', 'atrium', -1],
    ['library', 'reading', 1],
  ]) {
    const { model, floor } = shot(code)
    const bay = groupedPanes(model).find((p) => p.bay)
    assert.equal(bay.room, room)
    assert.equal(Math.sign(bay.s), side)
    assert.ok(Math.abs(bay.y + floor.base - 218.5385) < 0.001)
    const eye = new PerspectiveCamera(62, 1.5, 0.032, 125)
    eye.position.set(bay.x + side * 5, bay.y - 1.6, bay.z)
    eye.lookAt(bay.x, bay.y, bay.z)
    eye.updateMatrixWorld()
    const clip = new Frustum().setFromProjectionMatrix(
      new Matrix4().multiplyMatrices(eye.projectionMatrix, eye.matrixWorldInverse),
    )
    const glass = {
      wall: { value: new Vector4() },
      frame: { value: new Vector4() },
      pane: { value: null },
      time: 0,
    }
    const wall = reflectedRoom({}, model, { glazing: glass, day: new Vector2(1, 1) }, reflectedCamera)
    const rooms = new Set([room])
    wall.collect(eye, rooms, clip, false)
    assert.ok(wall.visible())
    let passes = 0
    wall.draw(
      {
        getRenderTarget: () => null,
        setRenderTarget: () => {},
        render(scene, camera) {
          passes++
          assert.ok(Math.abs(camera.position.x - bay.x + side * 5) < 0.001)
          assert.ok(new Vector3(bay.x, bay.y, bay.z).project(camera).z < -1)
          assert.ok(new Vector3(bay.x + side * 0.11, bay.y, bay.z).project(camera).z > -1)
        },
      },
      eye,
    )
    assert.equal(passes, 1)
    assert.ok(glass.wall.value.w > 0.95)
    assert.ok(Math.abs(glass.frame.value.z * bay.w - 1) < 1e-6)
    wall.collect(eye, new Set(), clip, false)
    assert.ok(!wall.visible() && !glass.pane.value)
    wall.dispose()
  }
})

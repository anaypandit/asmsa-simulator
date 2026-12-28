import test from 'node:test'
import assert from 'node:assert/strict'
import { Vector3, Euler } from 'three'
import { cameraSolids } from '../src/interior/camera-solids.js'
import { cameraRay } from '../src/camera.js'
import { photoPlace, indoorViews } from '../src/interior/viewpoints.js'

test('The trailing camera sees the pitched return stair above the atrium', () => {
  const { model, nav } = photoPlace(indoorViews.find((s) => s.code === 'lobby'))
  const stair = model.stairs.find((s) => s.room === 'atrium')
  const x = stair.start.x - 2.487,
    z = stair.start.z
  const focus = { x, z, y: nav.upright(x, z) + 1.35 }
  const dir = cameraRay(stair.heading, 0.515)
  const slab = model.pieces.filter(
    (p) => p.layer === 'residence-2' && p.room === 'reading' && Math.abs(p.pitch) > 0.2,
  )
  const hit = cameraSolids(slab)(focus, dir, 3.37)
  assert.ok(hit > 2 && hit < 2.2)
  assert.ok(nav.cameraLength(focus, dir, 3.37) <= hit + 0.0001)
  // There should still be space to see the walker from behind on
  // the way up, and a view back down over the same set of steps.
  for (let i = 0; i <= stair.steps; i++) {
    const u = stair.start.x - (i * stair.treads) / stair.steps
    const target = { x: u, z, y: nav.upright(u, z) + 1.17 }
    assert.ok(nav.cameraLength(target, cameraRay(stair.heading, -0.135), 3.1) > 1.95)
    assert.ok(nav.cameraLength(target, cameraRay(stair.heading + Math.PI, 0.451), 3.1) > 0.97)
  }
})

test('The rehearsal room header blocks a high camera while the open doorway stays clear', () => {
  const { nav } = photoPlace(indoorViews.find((s) => s.code === 'ensemble'))
  const pivot = { x: -0.5169, y: 1.35, z: 8.9655 }
  const angled = nav.cameraLength(pivot, cameraRay(1.2698, 0.515), 3.37)
  assert.ok(angled > 2.13 && angled < 2.27)
  assert.ok(nav.cameraLength(pivot, cameraRay(1.2698, 0.03), 3.37) > 3.25)
})

test('Camera clearance follows a rotated beam and distinguishes a gap from its axis-aligned bounds', () => {
  const beam = {
    kind: 'box',
    x: 3.01,
    y: 2.71,
    z: -3.2,
    w: 4.72,
    h: 0.26,
    d: 0.18,
    pitch: 0.92,
    a: 1.2,
    roll: -0.74,
  }
  const test = cameraSolids([beam])
  const rot = new Euler(beam.pitch, beam.a, beam.roll, 'YXZ')
  const from = (x, y, z) => new Vector3(x, y, z).applyEuler(rot).add(beam)
  const dir = new Vector3(0, 0, -1).applyEuler(rot)
  for (const u of [-2, 0, 2]) {
    assert.equal(test(from(u, 0.61, 2), dir, 4), 4)
    assert.ok(Math.abs(test(from(u, 0, 2), dir, 4) - 1.821) < 0.00001)
    assert.equal(test(from(u, 0.015, 0), dir, 4), 0.025)
    assert.equal(test(from(u, 0, 2), dir, 1), 1)
  }
})

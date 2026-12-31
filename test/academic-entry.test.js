import test from 'node:test'
import assert from 'node:assert/strict'
import { PerspectiveCamera, Vector3 } from 'three'
import { indoorViews, photoPlace } from '../src/interior/viewpoints.js'
import { entryMarks } from '../tools/entry-landmarks.js'
import { roomProjection } from '../tools/room-projection.js'
import { wayfinding } from '../src/interior/level.js'
import { visit } from '../src/interior/visit.js'
import { doorLayouts } from '../src/interior/doors.js'
import { reflectedCamera } from '../src/interior/mirrors.js'
import { tubShell } from '../src/interior/armchair.js'
import { interiorLink, readLink } from '../src/links.js'

const view = indoorViews.find((item) => item.code === 'reception')
const photo = photoPlace(view)
const { building, room, floor } = photo
const current = visit(building, room.id, photo, null, null, null)

test('The two lobby arrangements share their storefront and keep distinct walkable floor plans', () => {
  const map = wayfinding(floor, current.model)
  const earlier = wayfinding(floor, photo.model)
  assert.equal(wayfinding(floor), map)
  assert.equal(wayfinding(floor, undefined, 'reception'), earlier)
  const ring = (guide) =>
    guide.furniture.filter((p) => Math.abs(Math.hypot(p.x + 2.902, p.z - 2.019) - 1.723) < 0.002)
  assert.equal(ring(earlier).length, 20)
  assert.equal(ring(map).length, 0)
  assert.equal(photo.model.setup, 'reception')
  const point = { x: -2.902, z: 4.06 }
  assert.equal(current.nav.open(point.x, point.z), true)
  assert.equal(photo.nav.open(point.x, point.z), false)
  for (const place of [current, photo]) {
    const { nav, model } = place
    for (const goal of ['west1', 'a1-writing', 'vestibule', 'crossing1', 'east1', 'a1-ceramics-0']) {
      const target = nav.targets.get(goal)
      assert.ok(nav.route(place.p, target).length, goal)
      assert.ok(nav.route(target, nav.targets.get('entry')).length, goal)
    }
    const panes = model.windows.filter((w) => w.room === 'entry')
    assert.equal(panes.length, 3)
    assert.ok(panes.some((w) => w.x === 1.15 && w.w > 3))
    const doors = doorLayouts(model, nav)
    const pair = doors.find((d) => d.d.storefront)
    assert.equal(pair.leaves.length, 2)
    assert.equal(pair.angle, Math.PI / 2)
    assert.equal(pair.d.ajar, undefined)
    assert.equal(pair.d.transom.head, 3.17)
    const exit = model.openings.find((o) => o.external && o.from === 'vestibule')
    assert.equal(exit.x, -2.76)
    assert.equal(exit.z, 12.55)
    const shared = readLink(new URL(interiorLink(building, room, model.setup)).hash)
    const a = visit(shared.building, shared.room, null, null, null, shared.setup)
    assert.equal(a.nav.open(point.x, point.z), place === current)
  }
})

test('The earlier desk, lights and the alumni wall retain their A100 correspondence', () => {
  const { n, median, maximum } = roomProjection('reception', 1000, entryMarks)
  assert.equal(n, 50)
  assert.ok(median < 2 && maximum < 8.2)
  const profiles = photo.model.panels.filter((p) => p.key.startsWith('alumni-'))
  assert.equal(profiles.length, 10)
  assert.ok(profiles.every((p) => p.x < -6.5 && p.a === Math.PI / 2))
  const suite = (m) => m.panels.some((p) => p.key === 'reception-calendar')
  assert.ok(suite(photo.model) && !suite(current.model))
  const gallery = photo.model.panels.filter((p) => p.room === 'west1' && p.z > 3.25)
  const xs = gallery.sort((a, b) => a.x - b.x)
  assert.equal(xs.length, 7)
  for (let i = 1; i < xs.length; i++) assert.ok(xs[i].x - xs[i - 1].x > (xs[i - 1].w + xs[i].w) * 0.5)
})

test('Lobby mirror widens the reflected field while preserving its central ray', () => {
  const mirror = photo.model.mirrors.find((p) => p.curvature)
  const eye = new Vector3(0.4, 1.68, 2.35)
  const wide = new PerspectiveCamera(),
    flat = new PerspectiveCamera()
  assert.ok(reflectedCamera(flat, eye, { ...mirror, curvature: null }))
  assert.ok(reflectedCamera(wide, eye, mirror))
  assert.ok(wide.near < flat.near * 0.07)
  const center = new Vector3(mirror.x, mirror.y, mirror.z)
  for (const cam of [flat, wide]) {
    const projected = center.clone().project(cam)
    assert.ok(Math.hypot(projected.x, projected.y) < 1e-6)
  }
  assert.ok(flat.projectionMatrix.elements[0] > wide.projectionMatrix.elements[0] * 10)
})

test('Lobby chairs fit the collision bounds and have outward facing fabric on both resolutions', () => {
  for (const compact of [true, false]) {
    const geo = tubShell(compact)
    geo.computeBoundingBox()
    const extent = geo.boundingBox.getSize(new Vector3())
    assert.ok(extent.distanceTo(new Vector3(1, 1, 1)) < 1e-5)
    const { position: p, normal: n } = geo.attributes
    let rear = 0
    for (let i = 0; i < p.count; i++) {
      assert.ok(Number.isFinite(n.getY(i)))
      if (p.getZ(i) < p.getZ(rear)) rear = i
    }
    assert.ok(n.getZ(rear) < -0.65)
    geo.dispose()
  }
})

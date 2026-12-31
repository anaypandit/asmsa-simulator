import test from 'node:test'
import assert from 'node:assert/strict'
import { interiorLink, readLink } from '../src/links.js'
import { photoPlace, indoorViews, frameForRoom } from '../src/interior/viewpoints.js'
import { stepInside, visit, walkToRoom } from '../src/interior/visit.js'
import { sightLines } from '../src/interior/sight.js'
import { wayfinding } from '../src/interior/level.js'
import { findRooms } from '../src/interior/search.js'
import { deskMarks } from '../tools/desk-landmarks.js'
import { roomProjection } from '../tools/room-projection.js'

const shot = indoorViews.find((p) => p.code === 'reslife')
const { building, model, nav, floor } = photoPlace(shot)
const desk = building.rooms.get('s1front').room

test('The raised ledge, low worktop and short return follow the nested outlines on FA-2', () => {
  // Locate each span between two existing walls on the rotated
  // sheet, in the same 6x rendering used in the source notes.
  const x = (u) => -23.65 + ((u - 2846) * (23.65 - 17.651)) / (3065 - 2846)
  const z = (v) => 5.64 + ((v - 2015) * (10.579 - 5.64)) / (2226 - 2015)
  const near = (a, b, t = 0.027) => assert.ok(Math.abs(a - b) < t, a + ' vs ' + b)
  const pieces = model.pieces.filter((p) => p.room === desk.id && p.mat === 'stone #e0d7be')
  const ledge = pieces.find((p) => p.w > 3.5)
  const low = pieces.find((p) => p.w > 3 && p.y < 0.9)
  const end = pieces.find((p) => p.d > 1.1 && p.y < 0.9)
  const elbow = pieces.find((p) => p.y > 1 && p.d > 0.9)
  near(desk.x0, x(2933))
  near(ledge.z - ledge.d / 2, z(2082))
  near(ledge.z + ledge.d / 2, z(2098))
  near(elbow.x + elbow.w / 2, x(2948))
  near(elbow.z + elbow.d / 2, z(2137))
  near(low.z + low.d / 2, z(2122))
  near(end.x + end.w / 2, x(2972))
  near(end.z + end.d / 2, z(2172))
  assert.ok(ledge.y > low.y + 0.28)
  assert.equal(floor.parts.filter((p) => p.counter).length, 1)
  assert.ok(!model.panels.some((p) => p.room === 's1way' && p.z > 7.2 && p.z < 9.32))
})

test('The desk is visible from the camera and passage, with real clearance around the open end', () => {
  const seen = sightLines(model)
  const [x, , z, yaw] = shot.pose
  assert.ok(seen(x, z, yaw, 0.22).rooms.has('s1front'))
  assert.ok(seen(-22.56, 8.085, Math.PI / 2, 0.104).rooms.has('s1front'))
  assert.deepEqual(nav.missing, [])
  for (let u = -21; u < -17.91; u += 0.155) {
    // The mobile stand sits against the last bay of the counter.
    // Reach both the full ledge and the narrower clearance in front
    // of the cart, then check the doorway on its left.
    assert.ok(nav.canWalk({ x: u, z: 5.171 }, { x: u, z: 6.516 }))
    if (u < -18.885) assert.ok(nav.canWalk({ x: u, z: 6.516 }, { x: u, z: 6.841 }))
    assert.ok(!nav.open(u, 7.34))
    assert.ok(!nav.open(u, 7.999))
  }
  assert.ok(!nav.open(-18.17, 6.96))
  const a = { x: -17.03, z: 6.5155 },
    b = { x: -18.88, z: 6.5155 }
  assert.ok(nav.canWalk(a, b) && nav.canWalk(b, a))
  assert.ok(!nav.open(-21.09, 8.393))
  assert.ok(!nav.open(-20.463, 8.666))
  const behind = { x: -20.286, z: 9.792 }
  const door = { x: -21.994, z: behind.z }
  assert.ok(nav.canWalk(door, behind) && nav.canWalk(behind, door))
  const path = nav.route(nav.targets.get('s1front'), behind)
  assert.ok(path.some((p) => p.x < desk.x0 - 0.241))
  for (const [i, p] of path.entries()) if (i) assert.ok(nav.canWalk(path[i - 1], p))
})

test('A normal photo restores the plain desk and leaves a February walk and share links intact', () => {
  const a = photoPlace(shot)
  const lobby = frameForRoom(building.id, 'atrium')
  assert.equal(lobby.code, 'lobby')
  assert.equal(frameForRoom(building.id, 's1front'), shot)
  const normal = photoPlace(lobby, a)
  assert.ok(!normal.model.setup)
  assert.equal(a.model.setup, 'february')
  const bows = (m) =>
    m.pieces.filter((p) => p.room === 's1front' && p.kind === 'soft' && p.w < 0.141 && p.y > 1.5)
  assert.equal(bows(a.model).length, 5)
  assert.equal(bows(normal.model).length, 0)
  assert.equal(wayfinding(floor, normal.model), wayfinding(floor, a.model))
  const link = readLink(new URL(interiorLink(building, desk, 'february')).hash)
  assert.equal(link.room, desk.id)
  assert.equal(visit(link.building, link.room, null, null, null, link.setup).model.setup, 'february')
  assert.equal(readLink('#inside/cic/oaklawn/february'), null)
  assert.equal(readLink('#inside/student-center/s1front/ensemble'), null)
  for (const term of [
    'Residential Life',
    'Residence Life',
    'Res Life',
    'rlo',
    'reslife',
    'student center front desk',
  ])
    assert.equal(findRooms(term)[0].r.id, desk.id, term)
  assert.equal(findRooms('Residential Life office')[0].r.id, 's1office')
})

test('A guided walk reaches the desk and the office beyond the glass in either setup', () => {
  const quiet = () => {}
  for (const a of [photoPlace(shot), visit(building, 'atrium')]) {
    for (const id of ['s1front', 's1office', 's1supply', 's1front', 's1way']) {
      const { room } = building.rooms.get(id)
      assert.ok(walkToRoom(a, id, room.name))
      for (let i = 0; a.goal && i < 1200; i++) {
        stepInside(a, 1 / 30, () => 0, { x: 0, y: 0 }, true, { flat: false, reduced: false }, quiet, quiet)
        assert.ok(a.nav.open(a.p.x, a.p.z))
      }
      assert.ok(!a.goal, id)
      assert.equal(a.room.id, id)
    }
  }
})

test('The February view keeps the photographed wall, desk, display and bows in frame', () => {
  const stats = roomProjection('reslife', 1024, deskMarks)
  assert.equal(stats.n, 35)
  assert.ok(stats.median < 1.6 && stats.maximum < 6.5, JSON.stringify(stats))
})

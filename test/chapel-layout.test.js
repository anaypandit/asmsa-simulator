import test from 'node:test'
import assert from 'node:assert/strict'
import { Box3, Euler, Matrix4, Quaternion, Ray, Vector3 } from 'three'
import { auditoriumMarks, rear, side } from '../tools/auditorium-landmarks.js'
import { roomProjection } from '../tools/room-projection.js'
import { indoorViews, photoPlace } from '../src/interior/viewpoints.js'
import { buildLevel, wayfinding } from '../src/interior/level.js'
import { auditorium } from '../src/interior/court.js'
import { stepInside, visit, walkToRoom } from '../src/interior/visit.js'
import { chapelBays, chapelPiers, sideLancet } from '../src/lancet.js'
import { chapelRose } from '../src/chapel-rose.js'
import { rosette } from '../src/rose-glass.js'
import { blocked } from '../src/campus.js'
import { world } from '../src/layout.js'
import { interiorLink, readLink } from '../src/links.js'

const [main, gallery] = auditorium.floors
const shot = indoorViews.find((s) => s.code === 'chapel')

test('Nine side windows and the rib stations align inside and outside Selig Auditorium', () => {
  const m = buildLevel(main).model
  for (const side of [-1, 1]) {
    const windows = m.windows.filter(
      (w) =>
        w.room === 'nave' && Math.sign(w.x) === side && Math.abs(w.a) > 1 && w.base === sideLancet.sill,
    )
    const bays = chapelBays(side)
    assert.equal(windows.length, side === 1 ? 5 : 4)
    const piers = chapelPiers.filter((p) => p.s === side)
    for (const q of piers) {
      if (!q.upper) {
        const [x, z] = world(auditorium.axis, q.outer + q.s * 0.064, q.v)
        assert.ok(blocked(x, z, 0.128), 'walkers avoid each side pier')
      }
    }
    for (const v of bays) {
      assert.ok(windows.some((w) => Math.abs(w.z - v) < 0.001))
      assert.ok(piers.every((p) => Math.abs(v - p.v) > sideLancet.radius + p.width / 2))
    }
  }
  const { room } = auditorium.rooms.get('balcony')
  assert.ok(room.d > 4.2 && room.d < 4.6)
})

test('The photograph, floor guide and guided walk share the same luncheon setup', () => {
  const lecture = visit(auditorium, 'nave')
  const ordinary = wayfinding(main)
  const a = photoPlace(shot, lecture)
  assert.equal(a.floor, gallery)
  assert.equal(a.model.beyond.find((l) => l.source === main.id).seats.length, 72)
  assert.equal(a.model.setup, 'luncheon')
  const plan = wayfinding(main, undefined, a.model.setup)
  assert.notEqual(plan, ordinary)
  let floors = 0
  for (const id of ['stage', 'green-room', 'dressing', 'nave', 'balcony', 'nave']) {
    const target = auditorium.rooms.get(id)
    assert.ok(walkToRoom(a, id, target.room.name))
    for (let i = 0; a.goal && i < 1800; i++) {
      const f = a.floor
      stepInside(
        a,
        1 / 30,
        () => 0,
        { x: 0, y: 0 },
        true,
        { flat: false, reduced: false },
        () => {},
        () => {},
      )
      floors += Number(f !== a.floor)
      assert.ok(a.nav.open(a.p.x, a.p.z))
    }
    assert.equal(a.room.id, id)
    assert.ok(!a.goal)
    assert.equal(a.model.setup, 'luncheon')
  }
  assert.equal(floors, 3)
  assert.equal(a.model.seats.length, 72)
  assert.equal(lecture.model.seats.length, 120)
  assert.equal(wayfinding(main, a.model), plan)
  assert.equal(wayfinding(main), ordinary)
  assert.ok(plan.furniture.length > ordinary.furniture.length)
  for (const x of [-4.67, -1.45, 1.79, 4.91]) {
    assert.ok(a.nav.canWalk({ x, z: -2.24 }, { x, z: 8.36 }))
  }
  // Sample open space along each chair back after the tablecloth and
  // chairs have been pulled in. No pockets may strand a walker.
  for (let x = -4.925; x <= 5.12; x += 0.078) {
    for (let z = -1.22; z <= 8.35; z += 0.079) {
      if (a.nav.open(x, z)) assert.ok(a.nav.nearest({ x, z }, 0.52, true) >= 0, [x, z].join(', '))
    }
  }
  const back = visit(auditorium, 'nave', a, null, null, null)
  assert.equal(back.model.seats.length, 120)
})

test('Only known auditorium rooms accept a luncheon link', () => {
  for (const { room } of auditorium.rooms.values()) {
    for (const setup of ['luncheon', undefined]) {
      const url = interiorLink(auditorium, room, setup)
      const dest = readLink(new URL(url).hash)
      assert.equal(dest.room, room.id)
      assert.equal(dest.setup, setup)
    }
  }
  for (const suffix of [
    'auditorium/nave/party',
    'auditorium/unknown/luncheon',
    'cic/coding/luncheon',
    'auditorium/nave/luncheon/more',
  ])
    assert.equal(readLink('#inside/' + suffix), null)
})

test('The pointed heads of all nine side windows admit a view beneath the ceiling', () => {
  const { model } = buildLevel(main)
  const panes = model.pieces.filter((p) => p.mat === 'view #fff7e8 figured')
  assert.equal(panes.length, 9)
  const top = sideLancet.spring + sideLancet.rise
  const bounds = new Box3(new Vector3(-0.5, -0.5, -0.5), new Vector3(0.5, 0.5, 0.5))
  const testBoxes = model.pieces
    .filter(
      (p) => p.room === 'nave' && p.kind === 'box' && Math.abs(p.x) > 3.8 && !p.mat.startsWith('view '),
    )
    .map((p) => ({
      p,
      local: new Matrix4()
        .compose(
          new Vector3(p.x, p.y, p.z),
          new Quaternion().setFromEuler(new Euler(p.pitch, p.a, p.roll, 'YXZ')),
          new Vector3(p.w, p.h, p.d),
        )
        .invert(),
    }))
  for (const pane of panes) {
    assert.ok(Math.abs(pane.y + pane.h * 0.5 - top) < 0.001)
    const sign = Math.sign(pane.x)
    for (const drop of [0.124, 0.253]) {
      const eye = new Vector3(pane.x - 1.18 * sign, top - drop, pane.z)
      const ray = new Ray(eye, new Vector3(sign, 0, 0))
      for (const { p, local } of testBoxes) {
        const hit = ray.clone().applyMatrix4(local).intersectBox(bounds, new Vector3())
        if (!hit) continue
        hit.applyMatrix4(local.clone().invert())
        assert.ok(hit.distanceTo(eye) > 1.18, 'Blocked by ' + p.mat + ' at bay ' + pane.z)
      }
    }
  }
})

test('The round glass fits one stone opening across the lawn, floor and balcony', () => {
  const faces = [],
    discs = [],
    metal = []
  const paint = {}
  chapelRose(
    {
      face: (points) => faces.push(...points),
      part: (...p) => discs.push(p),
      bar: (a, b) => metal.push([a, b]),
    },
    paint,
  )
  assert.equal(discs.length, 1)
  const [x, z, y, w, , h, , finish, , shape] = discs[0]
  assert.equal(shape, 'disk')
  assert.equal(finish, paint)
  assert.equal(w, h)
  assert.ok(w > 1.8 && w < 1.9)
  assert.equal(metal.length, 4)
  const same = (a, b) => assert.ok(Math.abs(a - b) < 1e-7, `${a} vs ${b}`)
  // Check the actual masonry vertices, including the shadow line,
  // independently of the constants used to locate the glass.
  for (const [axis, center] of [
    [0, x],
    [2, y],
  ]) {
    const coords = faces.map((q) => q[axis])
    same((Math.min(...coords) + Math.max(...coords)) / 2, center)
  }
  const rims = faces.map(([u, , v]) => Math.hypot(u - x, v - y))
  assert.ok(Math.min(...rims) < w / 2 && Math.max(...rims) > w / 2)
  for (const floor of [main, gallery]) {
    const m = buildLevel(floor).model
    const panes = m.panels.filter((p) => p.key === 'selig-rosette')
    assert.equal(panes.length, 1)
    const [p] = panes
    assert.equal(p.paint, rosette)
    same(p.x, x)
    same(p.y + floor.base, y)
    same(p.w, w)
    same(p.h, h)
    same(Math.cos(p.a), -1)
    assert.ok(z - p.z > 0.25 && z - p.z < 0.58)
    const bars = m.pieces.filter(
      (v) => v.room === 'nave' && v.mat === 'metal #292927' && Math.abs(v.z - p.z) < 0.012,
    )
    assert.equal(bars.length, 4)
    for (const bar of bars) {
      same(Math.hypot(bar.x - p.x, bar.y - p.y), 0.787)
      assert.ok(bar.z < p.z && bar.z + bar.w / 2 > p.z)
    }
  }
})

test('Three balcony angles hold their measured framing across the ribs, lights and event furniture', () => {
  for (const [i, width, angle, count, max] of [
    [0, 1920, undefined, 102, 9.2],
    [1, 2560, rear, 104, 5.8],
    [2, 2048, side, 22, 4.8],
  ]) {
    const { n, median, maximum } = roomProjection('chapel', width, auditoriumMarks(i), angle)
    assert.equal(n, count)
    assert.ok(median < 1.9 && maximum < max, JSON.stringify({ i, median, maximum }))
  }
})

test('The covered easel and decorations belong to the luncheon and stand on the apron', () => {
  const { model, nav } = buildLevel(main, 'luncheon')
  const everyday = buildLevel(main).model
  const eventPiece = (p) => p.mat === 'fabric #c7af89' || (p.kind === 'ball' && p.w > 0.43)
  const decorations = model.pieces.filter(eventPiece)
  assert.equal(decorations.length, 5)
  assert.equal(everyday.pieces.filter(eventPiece).length, 0)
  for (const p of decorations) {
    assert.equal(nav.upright(p.x, p.z), 0.16)
    assert.ok(!nav.open(p.x, p.z))
  }
  for (const z of [2.03, 5.09]) {
    assert.ok(nav.canWalk({ x: -4.67, z }, { x: 4.91, z }))
  }
})

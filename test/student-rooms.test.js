import test from 'node:test'
import assert from 'node:assert/strict'
import { readLink } from '../src/links.js'
import { buildingById } from '../src/interior/catalog.js'
import { findRooms } from '../src/interior/search.js'
import { frame, roomAt } from '../src/interior/model.js'
import { atDoor } from '../src/interior/visit.js'
import { indoorViews, photoPlace } from '../src/interior/viewpoints.js'
import { buildLevel } from '../src/interior/level.js'
import { buildings, inside } from '../src/layout.js'
import { loungePier, westLights } from '../src/wing-bays.js'

const b = buildingById('student-center')
const room = (id) => b.rooms.get(id).room

test('Student services, named lounges and the library can be found without a room code', () => {
  for (const [description, id] of [
    ['Abernathy', 'n2hub'],
    ['Wes Burton', 's2hub'],
    ['school nurse', 's1health'],
    ['mailboxes', 's1post'],
    ['student center ATM', 's1post'],
    ['library office', 'n2support'],
    ['student center vending', 'n3hub'],
  ])
    assert.equal(findRooms(description)[0]?.r.id, id, description)
  for (const p of ['n', 's']) {
    for (const [old, id] of [
      ['2front', '2hub'],
      ['3front', '3hub'],
      ['3rear', '3quiet'],
    ]) {
      assert.equal(readLink('#inside/student-center/' + p + old)?.room, p + id)
    }
  }
  // Keep the coverage caveats in the same data the floor picker uses.
  for (const r of [
    's1health',
    's1office',
    's1post',
    's1hub',
    'n2hub',
    's2hub',
    'n2support',
    's2support',
    'n1eo2b',
  ])
    assert.match(room(r).basis, /estimated/i, r)
})

test('The two staggered bathrooms reverse across the library. The cross halls continue into the residential wings.', () => {
  for (const k of ['n2', 's2', 'n3', 's3']) {
    const a = room(k + 'private-a'),
      b = room(k + 'private-b')
    const near = room(k + 'wide-a'),
      far = room(k + 'wide-b')
    assert.equal(a.x0 > b.x0, k.startsWith('n'))
    assert.equal(near.x1, far.x1)
    assert.equal(room(k + 'cross').z0, room(k + 'walk').z0)
    assert.equal(room(k + 'cross').z1, room(k + 'walk').z1)
    assert.ok(room(k + 'cross').d > 1.5)
    assert.ok(near.closet > 0.96 && far.closet > 0.96)
  }
  assert.equal(room('n1eo2bath').shared, false)
  assert.equal(room('n1eo2b').kind, 'ag-stock')
  assert.equal(room('s1eo2bath').shared, true)
})

function reachable(nav, floor, r, x, z, limit = 0.68) {
  const p = nav.closest({ x, z }, limit)
  return (
    !!p && nav.open(p.x, p.z, 0.244) && roomAt(floor, p.x, p.z) === r && nav.nearest(p, 0.21, true) >= 0
  )
}

test('Every Student Center threshold is clear in both directions. The tower stairs and lift serve every floor.', () => {
  for (const [i, floor] of b.floors.entries()) {
    const { model, nav } = buildLevel(floor)
    assert.ok(
      model.actions.some((a) => a.kind === 'floors'),
      floor.label,
    )
    const tower = model.stairs.filter((a) => a.room.startsWith('tower-stair-'))
    for (const j of [i - 1, i + 1].filter((j) => j >= 0 && j < b.floors.length)) {
      const link = tower.find((t) => t.sign === j - i)
      assert.equal(link?.to, 'tower-stair-' + b.floors[j].label.toLowerCase())
    }
    for (const edge of floor.parts)
      for (const door of edge.doors) {
        if (door.external) continue
        const x = 0.617 * Math.sin(edge.a),
          z = 0.617 * Math.cos(edge.a)
        const a = { x: door.x - x, z: door.z - z },
          c = { x: door.x + x, z: door.z + z }
        assert.ok(nav.canWalk(a, c) && nav.canWalk(c, a), door.from + ' to ' + door.to)
      }
    if (floor.label === '1') {
      for (const s of [-1, 1]) {
        const end = s < 0 ? 'n1' : 's1',
          glazing = westLights(s)
        for (const [id, at] of [
          ['west', glazing.entry],
          ['steps', glazing.steps],
        ]) {
          const door = floor.exits.find((d) => d.id === end + id)
          assert.equal(door.at[1], s * at)
        }
      }
    }
  }
})

test('Seats, drawers and closet approaches stay clear in both mirrored arrangements and in the shorter gallery rooms', () => {
  let drawers = 0
  for (const floor of b.floors.slice(2)) {
    const { model, nav } = buildLevel(floor)
    for (const r of floor.rooms.filter((r) => r.kind === 'bedroom' && !r.studentSpace)) {
      const f = frame(model, r.x, r.z, r.angle, 0, r)
      const half = (r.galleryPair ? r.d : r.w) / 2
      const end = (r.galleryPair ? r.w : r.d) / 2
      const side = r.mirror
      const beds = r.staff
        ? [-end + 1.287]
        : r.galleryPair
          ? [-end + 1.232, end - 1.232]
          : [-end + 1.287, end - 1.329]
      for (const center of beds)
        for (const k of [-1, 1]) {
          const [x, z] = f.point(side * (half - 0.67 - 0.462), center + k * 0.463)
          assert.ok(reachable(nav, floor, r, x, z, 0.65), r.id + ' bed ' + center + ' drawer ' + k)
          drawers++
        }
      const [x, z] = f.point(side * (r.recess - half - 0.39), -end + r.closetDepth / 2)
      assert.ok(reachable(nav, floor, r, x, z, 0.55), r.id + ' closet')
      const seats = model.seats.filter((p) => p.room === r.id)
      assert.ok(seats.length > 0)
      for (const t of seats) assert.ok(reachable(nav, floor, r, t.x, t.z), r.id + ' study seat')
    }
  }
  assert.ok(drawers >= 480)
})

test('The library and café have reachable seats, and both ends of the gallery have windows', () => {
  for (const f of b.floors.slice(2)) {
    const { model, nav } = buildLevel(f)
    const cases =
      f.label === '1' ? ['cafe'] : f.label === '2' ? ['reading', 'n2rear', 's2rear', 'n2support'] : []
    for (const id of cases) {
      const seats = model.seats.filter((t) => t.room === id)
      assert.ok(seats.length > 0)
      for (const p of seats) {
        const accessible = Array.from({ length: 40 }, (_, k) => p.a + (k * Math.PI) / 20).some((a) => {
          if (id === 'cafe' && Math.cos(a - p.a) > 0.55) return false
          return [0.49, 0.54, 0.61].some((d) => {
            const x = p.x + d * Math.sin(a),
              z = p.z + d * Math.cos(a)
            return (
              nav.open(x, z, 0.244) && nav.nearest({ x, z }, 0.21, true) >= 0 && roomAt(f, x, z)?.id === id
            )
          })
        })
        assert.ok(accessible, id + ' ' + p.x + ',' + p.z)
      }
    }
    if (f.label === '1') continue
    for (const s of ['n', 's']) {
      const k = s + f.label
      const glazed = (id) => model.windows.some((w) => w.room === k + id)
      assert.equal(glazed('private-a'), s === 'n')
      assert.equal(glazed('private-b'), s === 's')
      assert.ok(glazed('way'))
    }
  }
})

test('All six end lounges share an open hall, an inset corner and a walkable way past the TV', () => {
  for (const floor of b.floors.filter((f) => f.id.startsWith('residence-'))) {
    const { model, nav } = buildLevel(floor)
    for (const s of [-1, 1]) {
      const prefix = (s < 0 ? 'n' : 's') + floor.label,
        id = prefix + 'lounge'
      const r = room(id),
        edge = westLights(s)
      const aperture = floor.links.find((d) => d.to === id)
      assert.equal(aperture.style, 'open')
      const from = { x: -78.072, z: s * (edge.end + 0.792) }
      const into = { x: from.x, z: s * (edge.end - 0.823) }
      assert.equal(roomAt(floor, from.x, from.z)?.id, prefix + 'end')
      assert.equal(roomAt(floor, into.x, into.z), r)
      assert.ok(nav.canWalk(from, into) && nav.canWalk(into, from))
      for (const z of [18.89, 16.729, 15.03, 14.216]) {
        const p = { x: -75.506, z: s * z }
        assert.ok(nav.open(p.x, p.z) && nav.route(from, p)?.length, id + ' at ' + z)
      }
      const corner = model.windows.find((w) => w.room === id && Math.abs(w.z - s * edge.inner) < 0.003)
      assert.ok(corner && corner.x < loungePier.west && corner.w > 0.85)
      // The open notch behind the pier used to be an invisible solid.
      for (const [x, y, solid] of [
        [corner.x, edge.inner - 0.54, false],
        [corner.x, edge.inner + 0.41, true],
        [loungePier.east - 0.165, edge.inner - 0.54, true],
      ]) {
        assert.equal(
          buildings.some((b) => inside(b, x, s * y)),
          solid,
        )
        if (!solid) assert.equal(roomAt(floor, x, s * y), undefined)
      }
      const seats = model.seats.filter((q) => q.room === id)
      assert.equal(seats.filter((q) => Number.isFinite(q.watch)).length, 5)
      const top = model.obstacles.find((p) => p.room === id && p.h === 0.743)
      assert.ok(top)
      for (const chair of seats.filter((q) => q.style === 'chair')) {
        const x = Math.abs(chair.x - top.x) - top.d * 0.5,
          z = Math.abs(chair.z - top.z) - top.w * 0.5
        assert.ok(Math.max(x, z) > 0.218, 'Chair must clear the table edge')
      }
    }
  }
})

test('Walk here faces the lounge without an exit prompt behind the camera', () => {
  const a = photoPlace(indoorViews.find((p) => p.code === 'lounge'))
  assert.equal(atDoor(a), undefined)
  a.p.yaw = -Math.PI / 2
  const out = atDoor(a)
  assert.equal(out.to, 'n1west')
  a.p.x = out.x + 0.49
  a.p.yaw = Math.PI / 2
  assert.equal(atDoor(a), out)
})

test('Walk here keeps the photographed study position and a clear return to the door, desk and wardrobe', () => {
  const shot = indoorViews.find((q) => q.code === 'twin')
  const { model, room, nav, p } = photoPlace(shot)
  assert.equal(p.x, shot.pose[0])
  assert.equal(p.z, shot.pose[2])
  assert.ok(nav.open(p.x, p.z))
  const targets = [
    nav.targets.get(room.id),
    { x: -50.115, z: 13.49 },
    { x: -49.142, z: 13.991 },
    { x: -48.811, z: 13.506 },
    { x: -50.207, z: 14.5 },
    { x: -50.15, z: 16.77 },
  ]
  for (const target of targets) {
    assert.ok(nav.open(target.x, target.z, 0.246))
    for (const [from, to] of [
      [p, target],
      [target, p],
    ]) {
      const path = nav.route(from, to)
      assert.ok(path.length >= 2)
      for (let i = 1; i < path.length; i++) assert.ok(nav.canWalk(path[i - 1], path[i], 0.243))
      const last = path.at(-1)
      assert.ok(Math.hypot(last.x - to.x, last.z - to.z) < 0.17)
    }
  }
  const objects = model.obstacles.filter((o) => o.room === room.id && o.kind === 'furniture')
  const desk = objects.find((q) => q.w === 1.24 && q.z < 13)
  const chair = objects.find((q) => q.w === 0.469 && q.z < 14)
  const nearest =
    chair.z - 0.5 * (chair.w * Math.abs(Math.sin(chair.a)) + chair.d * Math.abs(Math.cos(chair.a)))
  assert.ok(nearest > desk.z + 0.5 * desk.d)
  const mirror = model.mirrors.find((m) => m.room === room.id)
  assert.equal(mirror.round, true)
  assert.ok(mirror.w === mirror.h && mirror.w < 0.16)
  const caseBack = model.pieces.find((q) => q.room === room.id && q.w === 0.18 && q.h === 0.019)
  assert.ok(Math.abs(caseBack.y - mirror.y) < 0.0001)
  const gap = Math.hypot(caseBack.x - mirror.x, caseBack.z - mirror.z) - caseBack.h / 2
  assert.ok(gap > 0.001 && gap < 0.004)
})

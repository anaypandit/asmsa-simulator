import test from 'node:test'
import assert from 'node:assert/strict'
import { trip, indoorLeg, joinRooms } from '../src/interior/trips.js'
import { stepInside, visit } from '../src/interior/visit.js'
import { directory, buildingById } from '../src/interior/catalog.js'
import { world } from '../src/layout.js'
import { entrances, walkingDoor, crossingPoint } from '../src/interior/portals.js'
import { atWestDoor } from '../src/selig-stair.js'
import { home, dist, blocked } from '../src/campus.js'
import { navigatorTo } from '../src/route.js'
import { follow } from '../src/walk.js'

function walk(a, building, id = building.entry, flat = false) {
  const legs = trip(a, home, building, id)
  const message = (a?.room.id || 'courtyard') + ' to ' + id
  assert.ok(legs.length, message)
  let player = home,
    previous = ''
  for (const leg of legs) {
    if (leg.kind === 'outside') {
      assert.equal(a, null)
      const path = navigatorTo(leg.apron)(player)
      const p = { ...player, yaw: 0, face: 0 }
      assert.ok(path.length, message)
      for (let n = 0; n < 3000 && path.length; n++) assert.ok(follow(p, path, 0.21, 0.038), message)
      const step = leg.apron.seligLevel
      assert.ok(step == null ? !blocked(p.x, p.z) : atWestDoor(p, step), message)
      assert.ok(dist(p, leg.apron) < 0.05, message)
      a = visit(leg.entry.building, leg.entry.door.from, null, leg.entry)
      assert.equal(a.room.id, leg.entry.door.from)
      continue
    }
    let arrived = false
    assert.ok(
      indoorLeg(a, leg, id, () => {
        arrived = true
      }),
      message + ' from ' + a.room.id,
    )
    let notice
    for (let n = 0; n < 6000 && a.goal; n++) {
      stepInside(
        a,
        n % 2 ? 0.031 : 0.042,
        () => 0,
        { x: 0, y: 0 },
        true,
        { flat, reduced: flat },
        () => {},
        (s) => {
          notice = s
        },
      )
      assert.ok(a.nav.open(a.p.x, a.p.z), message + ' near ' + a.room.id)
    }
    assert.ok(
      !a.goal && a.room.id === leg.room,
      message + ' via ' + previous + ' expected ' + leg.room + ' got ' + a.room.id + ' ' + notice,
    )
    previous = a.room.id
    if (leg.kind === 'room') continue
    assert.ok(arrived, message + ' via ' + leg.room)
    if (leg.kind === 'exit') {
      assert.ok(dist(a.p, leg.entry.door) < 1.46, message)
      a = null
      player = leg.apron
    } else {
      a = joinRooms(a, leg.to, leg.id)
      assert.equal(a.room.id, leg.id)
      assert.ok(a.nav.open(a.p.x, a.p.z))
    }
  }
  assert.equal(a.building, building)
  assert.equal(a.room.id, id)
  assert.ok(dist(a.p, a.nav.targets.get(id)) < 0.24)
  return a
}
test('A continuous trip reaches each modeled campus entrance, classroom and workshop from the lawn', () => {
  for (const b of directory) {
    if (b.group === 'history' || b.group === 'project') {
      assert.deepEqual(trip(null, home, b, b.entry), [])
      continue
    }
    walk(null, b)
    walk(null, b, b.floors.at(-1).main || b.floors.at(-1).rooms[0].id, true)
  }
})
test('The walk to another building goes out through a door and can continue to a different floor', () => {
  let a = walk(null, buildingById('academic-building'), 'a2-biology-0')
  a = walk(a, buildingById('student-center'), 'reading')
  a = walk(a, buildingById('administration'), 'board', true)
  a = walk(a, buildingById('cic'), 'rehearsal')
  a = walk(a, buildingById('greenhouse'))
  walk(a, buildingById('selig-hall'), 'union')
})
test('Auditorium walks use the gallery stair internally and both direct passages to Selig Hall', () => {
  const hall = buildingById('selig-hall'),
    chapel = buildingById('auditorium')
  let a = walk(null, chapel, 'balcony')
  const internal = trip(a, home, chapel, 'stage')
  assert.deepEqual(
    internal.map((l) => l.kind),
    ['room'],
  )
  assert.deepEqual(
    trip(a, home, hall, 'union').map((l) => l.room),
    ['balcony', 'union'],
  )
  a = walk(a, chapel, 'stage')
  assert.deepEqual(
    trip(a, home, hall, 'union').map((l) => l.room),
    ['nave', 'union'],
  )
  a = walk(a, chapel, 'balcony', true)
  a = walk(a, hall, 'union')
  a = walk(a, chapel, 'lobby')
  walk(a, buildingById('academic-building'))
})
test('A cancelled indoor route cannot fire an old exit or building transition', () => {
  const e = entrances.find((t) => t.door.id === 'court' && t.building.id === 'student-center')
  const a = visit(e.building, 'reading')
  let count = 0
  assert.ok(indoorLeg(a, { kind: 'exit', room: e.door.from, entry: e }, 'Outside', () => count++))
  stepInside(
    a,
    0.04,
    (k) => Number(k === 'KeyW'),
    { x: 0, y: 0 },
    false,
    {},
    () => {},
    () => {},
  )
  assert.ok(!a.goal && !a.trail.length)
  assert.equal(count, 0)
})

test('Both levels of the Selig passage can be crossed on foot from either side', () => {
  for (const [building, id, arrival] of [
    ['selig-hall', 'passage', 'nave'],
    ['selig-hall', 'bridge', 'balcony'],
    ['auditorium', 'nave', 'passage'],
    ['auditorium', 'balcony', 'bridge'],
  ]) {
    const a = visit(buildingById(building), id)
    const gate = a.model.actions.find((t) => t.kind === 'link')
    const { yaw } = gate,
      s = Math.sin(yaw),
      c = Math.cos(yaw)
    Object.assign(a.p, { x: gate.x - 1.682 * s + 0.112 * c, z: gate.z - 1.682 * c - 0.112 * s, yaw })
    let q
    for (let i = 0; i < 74 && !q; i++) {
      stepInside(
        a,
        0.02,
        (k) => Number(k === 'KeyW'),
        { x: 0, y: 0 },
        false,
        {},
        () => {},
        () => {},
      )
      q = walkingDoor(a, a.p, 1, 0)
    }
    assert.equal(q?.destination.door.from, arrival, id)
    assert.equal(walkingDoor(a, a.p, 0, 1), null)
    assert.equal(walkingDoor(a, { ...a.p, yaw: yaw + Math.PI / 2 }, 1, 0), null)
    assert.equal(walkingDoor(a, { ...a.p, jump: 0.15 }, 1, 0), null)
    assert.equal(walkingDoor({ ...a, goal: {} }, a.p, 1, 0), null)
    const b = visit(q.destination.building, arrival, a)
    const pos = crossingPoint(q.destination, -q.offset, b.nav)
    assert.ok(b.nav.open(pos.x, pos.z))
    const [x, z] = world(a.building.axis, a.p.x, a.p.z)
    const [u, v] = world(b.building.axis, pos.x, pos.z)
    const dir = yaw + a.building.axis.a
    assert.ok(
      Math.abs((u - x) * Math.cos(dir) - (v - z) * Math.sin(dir)) < 0.005,
      'Lateral position is preserved',
    )
    assert.ok((u - x) * Math.sin(dir) + (v - z) * Math.cos(dir) > 0.5)
    const after = { ...b.p, ...pos, yaw: dir - b.building.axis.a }
    assert.equal(walkingDoor(b, after, 1, 0), null)
  }
})

test('The outdoor stair walk reaches the Administration lounge, uses the closest exit and reaches the CIC or auditorium', () => {
  const a = walk(null, buildingById('administration'), 'office-end3')
  const cic = buildingById('cic')
  const chapel = buildingById('auditorium')
  const [near] = trip(a, home, chapel, chapel.entry)
  assert.equal(near.entry.door.id, 'landing')
  const [exit] = trip(a, home, cic, cic.entry)
  assert.equal(exit.entry.door.id, 'street')
  walk(a, cic)
  const second = walk(null, buildingById('administration'), 'office-end3')
  walk(second, chapel)
})

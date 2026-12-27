import test from 'node:test'
import assert from 'node:assert/strict'
import { Vector3, PerspectiveCamera } from 'three'
import { wellness, ft } from '../src/interior/wellness.js'
import { roomAt } from '../src/interior/model.js'
import { buildLevel } from '../src/interior/level.js'
import { reflectedCamera } from '../src/interior/mirrors.js'
import { findRooms } from '../src/interior/search.js'
import { sightLines } from '../src/interior/sight.js'

const floor = wellness.floors[0]
const { model, nav } = buildLevel(floor)
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-7, a + ' expected ' + b)

test('The A12.01 equipment schedule and studio recesses agree with the walkable floor', () => {
  const stations = model.obstacles.filter((o) => o.equipment)
  const count = {}
  for (const o of stations) {
    const n = o.equipment
    count[n] = (count[n] || 0) + 1
    assert.equal(nav.open(o.x, o.z, 0.05), false)
    for (const i of [-1, 1])
      for (const j of [-1, 1]) {
        const x = o.x + (i * o.w * Math.cos(o.a) + j * o.d * Math.sin(o.a)) * 0.5
        const z = o.z + (j * o.d * Math.cos(o.a) - i * o.w * Math.sin(o.a)) * 0.5
        assert.equal(roomAt(floor, x, z)?.id, o.room, 'EQ-' + n + ' corner')
      }
  }
  assert.deepEqual(count, {
    16: 1,
    17: 1,
    18: 1,
    19: 1,
    20: 2,
    21: 1,
    22: 3,
    23: 2,
    24: 2,
    25: 2,
    26: 3,
    27: 1,
    bench: 2,
  })
  assert.deepEqual(
    stations.filter((o) => o.room === 'studio-1').map((o) => o.equipment),
    [26, 27],
  )
  assert.equal(
    model.obstacles.filter((o) => o.room === 'esports' && o.w === 1.194 && o.d === 0.765).length,
    15,
  )
  assert.equal(model.seats.filter((s) => s.room === 'esports').length, 25)
  assert.equal(model.seats.filter((s) => s.room === 'stream').length, 1)
  for (const [s, r] of [
    ['treadmill', 'gym'],
    ['wellness air hockey', 'gym'],
    ['ping pong wellness', 'welcome'],
    ['exercise balls', 'studio-1'],
  ]) {
    assert.equal(findRooms(s)[0]?.r.id, r, s)
  }
  assert.equal(findRooms('air hockey')[0].b.id, 'selig-hall')
})

test('W11 through W15 admit light and sight lines while W13 blocks passage', () => {
  const visible = sightLines(model)
  for (const [from, to, feet] of [
    ['esports', 'welcome', 6.75],
    ['esports', 'stream', 3.75],
    ['studio-1', 'welcome', 6],
    ['crosshall', 'studio-1', 12.25],
    ['crosshall', 'studio-2', 2.75],
  ]) {
    const windows = model.internalPanes.filter((p) => p.room === from && p.other === to)
    const fixed = to === 'welcome' && from === 'studio-1'
    assert.equal(windows.length, fixed ? 2 : 1)
    const doors = model.openings.filter(
      (d) => (d.from === from && d.to === to) || (d.to === from && d.from === to),
    )
    assert.equal(doors.length, fixed ? 0 : 1)
    for (const p of windows) {
      near(p.w, feet * ft)
      assert.ok(!nav.open(p.x, p.z, 0.04))
      const view = visible(p.x + Math.sin(p.a) * 0.477, p.z + Math.cos(p.a) * 0.477, p.a + Math.PI, 0.25)
      assert.ok(view.rooms.has(from) && view.rooms.has(to), from + ' ' + to)
    }
  }
  assert.equal(model.mirrors.find((o) => o.room === 'studio-1').count, 3)
  assert.equal(model.mirrors.find((o) => o.room === 'studio-2').count, 6)
})

test('A mirror fills its cropped frustum from all four corners at any viewing angle', () => {
  const eye = new PerspectiveCamera()
  for (const a of [0, 0.437, -Math.PI / 2, Math.PI, 5.221]) {
    const plane = { x: 11, y: 1.33, z: -6.2, a, w: 3.73, h: 2.274 }
    const p = (u, h, v) =>
      new Vector3(
        plane.x + u * Math.cos(a) + v * Math.sin(a),
        plane.y + h,
        plane.z - u * Math.sin(a) + v * Math.cos(a),
      )
    assert.equal(reflectedCamera(eye, p(1, 0, -0.6), plane), false)
    for (const [u, h, v] of [
      [0.01, 0.24, 7.61],
      [-3, 1, 0.28],
      [4, -0.28, 0.132],
    ]) {
      assert.ok(reflectedCamera(eye, p(u, h, v), plane))
      near(eye.position.distanceTo(p(u, h, -v)), 0)
      for (const i of [-1, 1])
        for (const j of [-1, 1]) {
          const q = p(i * plane.w * 0.5, j * plane.h * 0.5, 0).project(eye)
          near(q.x, -i)
          near(q.y, j)
          near(q.z, -1)
        }
      assert.ok(p(0, 0, -0.017).project(eye).z < -1)
      assert.ok(p(0, 0, 0.017).project(eye).z > -1)
    }
  }
})

test('The revised Wellness elevations pair the glazing, mirrors and lobby openings', () => {
  const windows = (room, w) =>
    model.windows.filter((o) => o.room === room && Math.abs(o.w - w * ft) < 0.001)
  const front = windows('welcome', 6)
  assert.equal(front.length, 2)
  for (const o of front) near(o.head, (23 + 5.5 / 12) * ft)
  assert.equal(windows('welcome', 3 + 2 / 12).length, 4)
  const [high] = windows('welcome', 40 + 5 / 12)
  near(high.head - high.base, (4 + 8 / 12) * ft)
  const arch = floor.links.find((o) => o.from === 'welcome' && o.to === 'gym')
  near(arch.clear, 10 * ft)
  const east = windows('gym', 16.25).find((w) => w.a === -Math.PI / 2)
  const glass = model.mirrors.find((p) => p.room === 'gym')
  assert.equal(glass.count, 4)
  near(glass.w, 16 * ft)
  near(glass.h, (7 + 8 / 12) * ft)
  near(glass.z, east.z)
  near(east.head, 10 * ft)
  near(east.base, glass.y + glass.h / 2)
  assert.equal(windows('gym', 16.25).filter((p) => p.base === 2 * ft).length, 3)
  for (const room of ['studio-1', 'studio-2']) {
    const [door] = windows(room, 14)
    near(door.head, 10 * ft)
  }
  const [west] = windows('studio-2', 25.333)
  near(west.base, 8 * ft)
  near(west.head, 10 * ft)
  assert.equal(model.obstacles.filter((o) => o.room === 'gym' && o.equipment).length, 20)
})

test('A walk can start behind the rower, beside the game table or just inside a washroom', () => {
  for (const [x, z] of [
    [25.56, 0.38],
    [25.52, 7.19],
    [20.1, 20.65],
    [36.23, 11.05],
  ]) {
    const p = { x, z },
      target = nav.targets.get('welcome')
    assert.ok(nav.open(x, z))
    const route = nav.route(p, target)
    assert.ok(route.length > 1, x + ',' + z)
    for (const step of route.slice(1)) {
      assert.ok(nav.canWalk(p, step))
      const n = Math.ceil(Math.hypot(step.x - p.x, step.z - p.z) / 0.026)
      const dx = (step.x - p.x) / n,
        dz = (step.z - p.z) / n
      for (let i = 0; i < n; i++) nav.move(p, dx, dz)
      assert.ok(Math.hypot(p.x - step.x, p.z - step.z) < 0.01)
    }
    assert.ok(Math.hypot(p.x - target.x, p.z - target.z) < 0.11)
  }
})

test('The equipment store is reached from the field terrace via 114-01', () => {
  const store = nav.targets.get('equipment')
  const terrace = nav.targets.get('west-walk')
  const west = nav.targets.get('studio-2')
  assert.equal(floor.rooms.find((r) => r.id === 'west-walk').openAir, true)
  const edges = floor.parts.filter((e) => e.room.id === 'equipment' || e.other?.id === 'equipment')
  const gates = edges.flatMap((e) => e.doors)
  assert.equal(gates.length, 1)
  assert.equal(gates[0].to, 'west-walk')
  const line = nav.route(west, store)
  const visited = new Set()
  for (let i = 1; i < line.length; i++) {
    const a = line[i - 1],
      b = line[i]
    for (let j = 0; j <= 40; j++) {
      visited.add(roomAt(floor, a.x + ((b.x - a.x) * j) / 40, a.z + ((b.z - a.z) * j) / 40)?.id)
    }
  }
  assert.ok(visited.has('west-walk'))
  assert.ok(nav.route(terrace, store).length)
  assert.ok(sightLines(model)(terrace.x, terrace.z, terrace.yaw).exterior)
  for (const id of ['wash-west', 'wash-east']) {
    assert.ok(!model.windows.some((w) => w.room === id))
    assert.ok(model.mirrors.some((m) => m.room === id))
  }
})

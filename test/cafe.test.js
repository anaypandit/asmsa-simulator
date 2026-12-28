import test from 'node:test'
import assert from 'node:assert/strict'
import { blocked, surface, move } from '../src/campus.js'
import { datum } from '../src/elevation.js'
import { diningFront } from '../src/layout.js'
import { walkDistance, vergeDrop } from '../src/walk-edges.js'
import { ceiling, headroom } from '../src/walk.js'
import { buildingById } from '../src/interior/catalog.js'
import { buildLevel } from '../src/interior/level.js'
import { entrances, walkingDoor, crossingPoint } from '../src/interior/portals.js'
import { counterProbes } from '../src/interior/counter-probes.js'
import { counterData } from '../src/interior/counter-data.js'
import { directions } from '../src/reflection-faces.js'

const restaurant = buildingById('student-center')
const floor = restaurant.rooms.get('cafe').floor
const { nav, model } = buildLevel(floor)
const { x, doors, posts, columnX, shadeX } = diningFront

test('Each recessed café doorway admits an entire row of walking approaches', () => {
  const pair = entrances.filter((e) => e.building === restaurant && e.door.from === 'cafe')
  assert.equal(pair.length, 2)
  for (const entry of pair) {
    assert.equal(entry.x, x)
    assert.ok(doors.some((z) => Math.abs(z - entry.z) < 1e-6))
    const { yaw } = entry
    for (let i = -13; i <= 13; i++) {
      const offset = 0.05 * i
      const p = { x: -42.954, z: entry.z - offset, yaw }
      move(p, x - 0.46 - p.x, 0)
      assert.ok(Math.abs(p.x - x + 0.46) < 1e-7)
      assert.ok(Math.abs(p.z - entry.z + offset) < 1e-7)
      const doorway = walkingDoor(null, p, 1, 0)
      assert.equal(doorway?.entry, entry)
      const indoor = crossingPoint(entry, doorway.offset, nav)
      assert.ok(nav.open(indoor.x, indoor.z))
      assert.ok(Math.abs(indoor.z - p.z) < 1e-7)
      assert.ok(Math.abs(surface(p.x, p.z) + datum - floor.base) < 0.073)
    }
  }
})
test('The dining patio slopes gently to the turf and carries the picnic furniture', () => {
  for (const z of [-6, -4, 0.4, 4, 6]) {
    for (let i = 0; i <= 59; i++) {
      const u = -46 + 0.108 * i
      assert.ok(walkDistance(u, z) <= 0)
      assert.equal(vergeDrop(u, z), 0)
      assert.ok(Math.abs(surface(u, z) + datum - (213.18 + 0.01191 * (u + 39.04) + 0.00209 * z)) < 0.003)
    }
    assert.ok(surface(-46.23, z) < surface(-46.137, z) - 0.04)
  }
})
test('Open grating, shade columns and the dropped lobby beam leave headroom', () => {
  assert.equal(posts.length, 4)
  assert.equal(diningFront.blades.length, 16)
  for (const z of posts) assert.ok(blocked(columnX, z, 0.07))
  for (const z of doors) {
    assert.ok(!blocked(columnX, z))
    assert.ok(ceiling(shadeX, z) - surface(shadeX, z) > headroom)
    assert.ok(ceiling(x - 0.66, z) - surface(x - 0.66, z) > headroom)
    assert.ok(ceiling(x - 0.66, z) < ceiling(shadeX, z))
  }
  for (const u of [-24.48, -23.74, -22.56]) {
    for (const z of [-4, -2, 0, 2, 4]) {
      assert.ok(nav.open(u, z))
      assert.ok(nav.ceiling(u, z) > headroom)
      assert.ok(nav.ceiling(u, z) < 2.45)
    }
  }
  for (let x = -25.8; x < -22.56; x += 0.08) assert.ok(Math.abs(nav.ceiling(x, 0) - 2.437) < 0.001)
  assert.ok(nav.ceiling(-26.01, 0) > 7)
  assert.equal(model.polygons.filter((p) => p.room === 'cafe' && p.vertices.length === 5).length, 30)
})

test('The serving counter leaves room for the kitchen door to swing and for a walker to pass', () => {
  // An obstructed swing can suppress the leaf while leaving an open passage.
  const door = nav.doors.find(({ d }) => d.from === 'n1rear' && d.to === 'n1front')
  assert.ok(door)
  assert.deepEqual(door.leaves, [1])
  assert.equal(door.angle, Math.PI / 2)
  assert.ok(door.d.ajar > 0.8 && door.d.ajar < 1)
  // The clock is in the path of a door folding against the servery.
  // Both the swing and the resting leaf must stay inside the kitchen.
  assert.ok(Math.sin(door.d.a) * door.dir > 0)
  const dial = model.panels.find((p) => p.key === 'cafe-clock')
  assert.ok(dial.x < door.d.x && Math.abs(dial.z - door.d.z) > door.d.w * 0.5 + dial.w * 0.5)
  for (const offset of [-0.1, 0, 0.1]) {
    const point = (u) => ({ x: door.d.x + u, z: door.d.z + offset })
    assert.ok(nav.canWalk(point(-0.72), point(0.72), 0.258))
    assert.ok(nav.canWalk(point(0.72), point(-0.72), 0.258))
  }
})

test('The café face shows Central time on both sides of the daylight saving change', () => {
  const dial = model.panels.find((p) => p.key === 'cafe-clock')
  const rotations = [],
    numerals = []
  const canvas = {
    clearRect() {},
    save() {},
    restore() {},
    translate() {},
    scale() {},
    fillRect() {},
    rotate(a) {
      rotations.push(a)
    },
    fillText(n) {
      numerals.push(n)
    },
  }
  for (const [stamp, hour, minute] of [
    ['2026-03-08T07:59:00Z', 1, 59],
    ['2026-03-08T08:00:00Z', 3, 0],
    ['2026-09-30T14:13:00Z', 9, 13],
  ]) {
    numerals.length = 0
    dial.paint(canvas, 256, 256, Date.parse(stamp))
    assert.deepEqual(numerals, ['12', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11'])
    const [short, long] = rotations.slice(-2)
    assert.ok(Math.abs(short - ((hour + minute / 60) * Math.PI) / 6) < 1e-6)
    assert.ok(Math.abs(long - (minute * Math.PI) / 30) < 1e-6)
  }
})

test('Every café reflection spans six faces taken from a clear point between counters', () => {
  const map = Buffer.from(counterData, 'base64')
  assert.equal(map.toString('ascii', 8, 12), 'WEBP')
  const type = map.toString('ascii', 12, 16)
  assert.ok(['VP8X', 'VP8 '].includes(type))
  const width = type === 'VP8X' ? 1 + map.readUIntLE(24, 3) : map.readUInt16LE(26) & 0x3fff
  const height = type === 'VP8X' ? 1 + map.readUIntLE(27, 3) : map.readUInt16LE(28) & 0x3fff
  assert.equal(width / directions.length, height / counterProbes.length)
  for (const [x, y, z] of counterProbes) {
    assert.ok(nav.open(x, z, 0.258))
    assert.ok(y > 0 && y < nav.ceiling(x, z))
    for (const [dx, dy, dz] of directions)
      assert.ok(nav.cameraLength({ x, y, z }, { x: dx, y: dy, z: dz }, 0.08) >= 0.079)
  }
})

test('The serving glass stops the camera and the range hood limits jumps without blocking the aisle', () => {
  const eye = { x: -20.62, y: 1.43, z: -10.17 }
  assert.ok(nav.open(eye.x, eye.z))
  const arm = nav.cameraLength(eye, { x: 1, y: 0, z: 0 }, 2.6)
  assert.ok(arm > 0.35 && arm < 0.9)
  const reach = (y) => nav.cameraLength({ ...eye, y }, { x: 1, y: 0, z: 0 }, 2.6)
  assert.ok(reach(1.27) < arm && arm < reach(1.615))
  // Cross the far edge from under the open ceiling to the hood and
  // back out again. The range and the glass have separate profiles.
  assert.ok(nav.ceiling(-16.2, -14.63) > 2.6)
  assert.ok(nav.ceiling(-16.2, -11.372) > 2.6)
  assert.ok(nav.canWalk({ x: -16.25, z: -14.83 }, { x: -16.25, z: -12.15 }, 0.258))
  for (const z of [-14.25, -13.75, -12.92, -12.12]) {
    assert.ok(nav.open(-16.2, z, 0.258))
    const top = nav.ceiling(-16.2, z)
    assert.ok(top > headroom && top < 2.3)
  }
})

test('The glass screen and lounge seating below the stair leave the landing clear on both levels', () => {
  const { room: lobby } = restaurant.rooms.get('atrium')
  const { floor: upper } = restaurant.rooms.get('reading')
  const { nav: above } = buildLevel(upper)
  const landing = floor.base + lobby.up.rise / 2
  for (const u of [1.53, 1.75, 2, 2.22]) {
    for (const side of [-1, 1]) {
      const guide = side < 0 ? nav : above
      const base = side < 0 ? floor.base : upper.base
      for (const step of [0.12, 0.57, 1.04]) {
        const x = lobby.x + u
        const z = lobby.z + side * step
        assert.ok(guide.open(x, z, 0.258))
        assert.ok(Math.abs(guide.upright(x, z) + base - landing) < 0.001)
      }
    }
  }
})

test('The kitchen cart and service stations leave a path through the café', () => {
  for (const p of model.service) assert.ok(nav.open(p.x, p.z, 0.265))
  const points = ['cafe', 'n1rear', 'n1front'].map((id) => nav.targets.get(id))
  for (const [start, end] of [
    [0, 1],
    [1, 2],
    [2, 0],
  ]) {
    const path = nav.route(points[start], points[end])
    assert.ok(path.length >= 2)
    for (let i = 1; i < path.length; i++) assert.ok(nav.canWalk(path[i - 1], path[i], 0.258))
  }
})

test('One steel panel spans the turn on each side of the lobby landing', () => {
  const pieces = model.pieces.filter((p) => p.room === 'atrium')
  const grips = pieces.filter((p) => p.kind === 'cylinder' && p.w === 0.044 && p.h > 1.4 && p.h < 1.41)
  assert.equal(grips.length, 2)
  for (const grip of grips) {
    const { x, y, z } = grip
    const across = pieces.filter((p) => Math.abs(p.z - z) < 0.04 && Math.abs(p.x - x) < grip.h / 2)
    assert.ok(
      !across.some(
        (p) =>
          Math.abs(p.x - x) < 0.55 &&
          Math.abs(p.y - y + 0.6) < 0.34 &&
          p.h * Math.abs(Math.cos(p.pitch || 0)) > 0.5,
      ),
    )
    const bolts = across.filter((p) => p.kind === 'cylinder' && p.w === 0.025 && p.mat === grip.mat)
    assert.equal(bolts.length, 8)
    for (const sign of [-1, 1]) {
      const row = bolts.filter((p) => sign * (p.x - x) > 0.5)
      assert.equal(row.length, 4)
      assert.equal(new Set(row.map((p) => p.x)).size, 1)
      assert.ok(row.every((p) => p.y < y - 0.22 && p.y > y - 0.71))
    }
  }
})

test('The lobby cove, office window, display pair and lettering stay on their supporting surfaces', () => {
  for (const [x, z, y] of [
    [-20.7, 0, 2.743],
    [-18.2, 0, 3.082],
    [-13, 3.8, 2.743],
  ]) {
    assert.ok(nav.open(x, z))
    assert.ok(Math.abs(nav.ceiling(x, z) - y) < 0.002)
  }
  const window = model.internalPanes.find((p) => p.room === 'atrium' && p.other === 's1office')
  assert.ok(window.w > 4)
  for (const dx of [-1.95, 0, 1.95]) assert.ok(!nav.open(window.x + dx, window.z, 0.06))
  const screens = model.panels.filter((p) => p.key.startsWith('lobby-screen-'))
  assert.equal(screens.length, 2)
  for (const p of screens)
    assert.ok(p.x - p.w / 2 > window.x + window.w / 2 && p.z < window.z && window.z - p.z < 0.33)
  const print = model.panels.find((p) => p.key === 'lobby-education')
  const glass = model.pieces.find((p) => p.mat === 'glass #b5cecf' && p.w > 3 && p.room === 'atrium')
  assert.ok(print.x < glass.x && Math.abs(glass.x - print.x - glass.d / 2) < 0.002)
  assert.ok(Math.abs(glass.z - print.z) + print.w / 2 < glass.w / 2)
  assert.ok(Math.abs(glass.y - print.y) + print.h / 2 < glass.h / 2)
  assert.ok(Math.sin(print.a) < -0.99)
})

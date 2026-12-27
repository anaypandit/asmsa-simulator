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
  assert.ok(nav.ceiling(-25, 0) > 7)
  assert.equal(model.polygons.filter((p) => p.room === 'cafe' && p.vertices.length === 5).length, 30)
})

test('The serving counter leaves room for the kitchen door to swing and for a walker to pass', () => {
  // An obstructed swing can suppress the leaf while leaving an open passage.
  const door = nav.doors.find(({ d }) => d.from === 'n1rear' && d.to === 'n1front')
  assert.ok(door)
  assert.equal(door.leaves.length, 1)
  for (const offset of [-0.1, 0, 0.1]) {
    const point = (u) => ({ x: door.d.x + u, z: door.d.z + offset })
    assert.ok(nav.canWalk(point(-0.72), point(0.72), 0.258))
    assert.ok(nav.canWalk(point(0.72), point(-0.72), 0.258))
  }
})

test('The serving glass stops the camera and the range hood limits jumps without blocking the aisle', () => {
  const eye = { x: -20.62, y: 1.43, z: -10.17 }
  assert.ok(nav.open(eye.x, eye.z))
  const arm = nav.cameraLength(eye, { x: 1, y: 0, z: 0 }, 2.6)
  assert.ok(arm > 0.35 && arm < 0.9)
  for (const z of [-14.63, -13.75, -12.92]) {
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

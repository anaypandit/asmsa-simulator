import test from 'node:test'
import assert from 'node:assert/strict'
import { readLink } from '../src/links.js'
import { buildingById } from '../src/interior/catalog.js'
import { doorApproach } from '../src/interior/doors.js'
import { indoorViews, photoPlace } from '../src/interior/viewpoints.js'
import { roomAt } from '../src/interior/model.js'
import { buildLevel } from '../src/interior/level.js'
import { lightGrid } from '../src/interior/irradiance.js'
import { seligBays, lawnWindow, landingGlass } from '../src/selig-glazing.js'

const selig = buildingById('selig-hall')

test('Both upper floors have eight rear and five lawn bedrooms, with three west of the service rooms', () => {
  const mirror = (m, id) => m.mirrors.find((o) => o.room === id)
  for (const floor of selig.floors.slice(2)) {
    const { model } = buildLevel(floor)
    const bedrooms = floor.rooms.filter((r) => r.selig === 'single')
    const lawn = bedrooms.filter((r) => r.z0 > 0)
    const storage = selig.rooms.get('storage-' + floor.label).room
    assert.equal(bedrooms.filter((r) => r.z1 < 0).length, 8)
    assert.equal(lawn.length, 5)
    assert.equal(lawn.filter((r) => r.x1 <= storage.x0).length, 3)
    for (const r of bedrooms) {
      assert.ok(
        model.windows.some((o) => o.room === r.id),
        r.id,
      )
      assert.ok(mirror(model, r.id), r.id)
    }
    for (const [a, b] of [
      ['n0', 'n1'],
      ['n2', 'n3'],
      ['n4', 'n5'],
      ['n6', 'n7'],
      ['s0', 's1'],
      ['s3', 's4'],
    ]) {
      const pair = [a, b].map((key) => mirror(model, 'h' + floor.label + key))
      assert.ok(Math.abs(pair[0].z - pair[1].z) < 0.01)
      assert.ok(Math.abs(pair[0].x - pair[1].x) < 0.32)
    }
    assert.equal(readLink('#inside/selig-hall/study-' + floor.label).room, 'h' + floor.label + 's3')
  }
})

test('The two approaches to the chapel stage pass on either side of the lectern', () => {
  const floor = buildingById('auditorium').rooms.get('nave').floor
  const { nav } = buildLevel(floor)
  const open = floor.parts.flatMap((p) => p.doors).find((d) => d.from === 'nave' && d.to === 'stage')
  for (const sign of [-1, 1]) {
    const x = open.x + sign * open.w * 0.2
    const front = { x, z: open.z - 0.62 },
      back = { x, z: open.z + 0.62 }
    assert.ok(nav.canWalk(front, back) && nav.canWalk(back, front))
  }
})

test('Cool and warm lights change the color of the light volume independently of brightness', () => {
  const grid = (color) =>
    lightGrid({
      floor: { x0: -1.5, z0: -1.5, w: 3, d: 3, rooms: [{ height: 3 }] },
      lights: [{ x: 0, y: 2.51, z: 0, power: 1.8, radius: 3.5, color }],
      obstacles: [],
      windows: [],
    }).data
  const neutral = grid('#fff0d3'),
    cool = grid('#f3f7ff'),
    warm = grid('#ffcc77')
  assert.deepEqual(grid(), neutral)
  let seen = false
  for (let i = 0; i < neutral.length; i += 4) {
    assert.equal(cool[i], neutral[i])
    assert.equal(warm[i], neutral[i])
    assert.equal(neutral[i + 3], 128)
    if (neutral[i] > 90) {
      assert.ok(cool[i + 3] > 128 && warm[i + 3] < 128)
      seen = true
    }
  }
  assert.ok(seen)
})

test('Selig lawn apertures align inside and out on both bedroom levels and at the dining area', () => {
  for (const floor of selig.floors.slice(1)) {
    const level = +floor.label
    const { model } = buildLevel(floor)
    const front = model.windows.filter((w) => w.z > 4.89)
    assert.equal(seligBays[level].includes(-9.265), level === 1)
    assert.equal(seligBays[level].includes(-14.473), level !== 1)
    for (const x of seligBays[level]) {
      const pane = front.find((w) => Math.abs(w.x - x) < 0.001)
      // Moving the car to the hall uncovers the lawn window in the
      // small return behind the shaft on all three upper storeys.
      if (x === -1.887) assert.equal(pane?.room, level === 1 ? 'utility' : 'storage-' + level)
      assert.ok(pane, 'Missing window at ' + x + ' on ' + level)
      const { width, head } = lawnWindow(level, x)
      assert.ok(Math.abs(pane.w - width) < 0.002, 'Partition clips ' + x + ' on ' + level)
      assert.ok(Math.abs(pane.head + floor.base - head) < 0.002)
    }
    if (level === 2) {
      const stack = front.filter((w) => Math.abs(w.x - landingGlass) < 0.01)
      assert.equal(stack.length, 2)
      assert.ok(stack[1].base - stack[0].head > 1)
    }
  }
})

test('Student Union posts follow both rows of the lower-level diagram', () => {
  const { model, nav } = buildLevel(selig.rooms.get('union').floor)
  // Centres read in the 2500 by 1841 embedded drawing on page 23.
  // Normalize each axis separately between walls, leaving room for
  // line widths, the crop and offsets implied by the photograph.
  const bases = model.pieces.filter((p) => p.room === 'union' && p.mat === '#847f77')
  assert.equal(bases.length, 6)
  const controls = [
    [963, 698.75],
    [1108.5, 698.75],
    [1252, 698.75],
    [963, 626.25],
    [1081.25, 626.25],
    [1221.5, 626.25],
  ]
  const seen = new Set()
  for (const [u, v] of controls) {
    // Register to the east facade, with the full width of the upper
    // drawing fixing scale. Neither anchor uses a post or inner wall.
    const x = 16.96 + ((u - 1354.75) * 33.92) / 1132
    const z = -4.9 + ((v - 499) * 9.91) / (826 - 499)
    const p = bases.find((p) => Math.abs(p.x - x) < 0.02 && Math.abs(p.z - z) < 0.17)
    assert.ok(p, 'Missing column near ' + x + ' ' + z)
    assert.ok(!nav.open(p.x, p.z, 0.04))
    seen.add(p)
  }
  assert.equal(seen.size, 6)
  const lights = model.pieces.filter((p) => p.room === 'union' && p.mat === 'glow #fffaff')
  assert.equal(lights.length, 24)
  for (const p of lights) {
    assert.ok(p.y > 2.24)
    assert.ok(bases.every((b) => Math.abs(b.x - p.x) > 0.273 || Math.abs(b.z - p.z) > p.w / 2 + 0.193))
  }
})
test('The Union opens into the east passage with the swinging leaf clear of the first step', () => {
  const { model, nav } = buildLevel(selig.rooms.get('union').floor)
  const door = nav.doors.find((d) => d.d.from === 'link-lower')
  assert.ok(door)
  assert.equal(door.dir, -1)
  assert.equal(door.angle, Math.PI)
  assert.deepEqual(door.leaves, [1])
  const flight = model.stairs.find((s) => s.room === 'link-lower')
  assert.ok(Math.abs(door.d.x - flight.start.x) < 0.02)
  assert.ok(door.d.z < flight.start.z - 0.24)
  assert.ok(nav.canWalk({ x: 10.65, z: 0 }, { x: 15.86, z: 0 }, 0.258))
  for (const offset of [-0.126, 0, 0.126]) {
    const x = door.d.x + offset
    for (let z = 0.11; z < flight.start.z; z += 0.042) {
      assert.ok(nav.open(x, z, 0.258))
      assert.ok(nav.ceiling(x, z) - nav.upright(x, z) > 2.15)
    }
  }
  // The same player can reach both viewing groups and enter from
  // either end of the patterned side sofa without cutting a corner.
  const start = nav.targets.get('alcove')
  for (const [x, z] of [
    [5.686, 1.486],
    [8.189, 1.769],
    [6.851, 2.521],
    [6.43, 3.375],
    [13.736, 2.187],
    [10.585, 2.73],
  ]) {
    const path = nav.route(start, { x, z })
    assert.ok(nav.open(x, z, 0.258) && path.length >= 2)
    for (let k = 1; k < path.length; k++) assert.ok(nav.canWalk(path[k - 1], path[k], 0.258))
  }
})

test('Upper doors follow the two staggered rows and clear a direct approach on both storeys', () => {
  // Centres on the 2500 × 1817 image in the school diagram, page 25.
  // The first two measured bays in the photograph also constrain this
  // fit. Repeating them upstairs is a reconstruction of the shared plan.
  const marks = { n: [94, 238, 288, 432, 635, 775, 891, 1033], s: [33, 168, 288, 817.5, 1009] }
  for (const floor of selig.floors.slice(2)) {
    const { model, nav } = buildLevel(floor)
    const doors = nav.doors.filter((door) => door.d.residenceTrim)
    assert.equal(doors.length, 17)
    for (const [row, values] of Object.entries(marks))
      for (const [i, u] of values.entries()) {
        const id = 'h' + floor.label + row + i
        const door = doors.find((t) => t.d.to === id)
        const x = ((u - 568) * 33.92) / 1132
        assert.ok(door && Math.abs(door.d.x - x) < 0.13, id)
        assert.equal(Math.sign(door.d.z), row === 'n' ? -1 : 1)
      }
    const hall = floor.rooms.find((r) => r.selig === 'hall')
    for (const door of doors) {
      const { d, dir, angle } = door
      assert.equal(dir, -d.side, d.to)
      assert.equal(angle, Math.PI / 2, d.to)
      if (d.hinge) assert.deepEqual(door.leaves, [d.hinge], d.to)
      for (const dx of [-0.105, 0, 0.105]) {
        const x = d.x + dx
        const a = { x, z: hall.z },
          b = { x, z: d.z + Math.sign(d.z) * 1.2 }
        assert.ok(nav.canWalk(a, b, 0.258) && nav.canWalk(b, a, 0.258), d.to)
      }
    }
    const plaques = model.pieces.filter((p) => p.mat === '#504f52' && !p.layer)
    assert.equal(plaques.length, doors.length)
    for (const [i, p] of plaques.entries()) {
      for (const q of plaques.slice(i + 1))
        assert.ok(Math.abs(p.z - q.z) > 1 || Math.abs(p.x - q.x) > (p.w + q.w) / 2)
      for (const { d } of doors)
        if (Math.abs(d.z - p.z) < 0.2) assert.ok(Math.abs(p.x - d.x) > (p.w + d.w) / 2, d.to)
    }
  }
})

test('Walking down the middle leaves the doors shut, and the walker and camera can cross either way', () => {
  const { nav } = buildLevel(selig.rooms.get('hall-2').floor)
  const doors = nav.doors.filter((t) => t.d.residenceTrim)
  for (const t of doors) {
    const { x, z } = t.d,
      side = Math.sign(z)
    const mid = { x, z: 0.068, face: -Math.PI / 2 }
    assert.equal(doorApproach(t, mid, { x: x + 1.963, z: 0.068 }), 0)
    const toward = { ...mid, face: side === 1 ? 0 : Math.PI }
    assert.ok(doorApproach(t, toward, toward) > 0.4)
    const backwards = { x, z: z - side * 0.42, face: Math.PI - toward.face }
    assert.equal(doorApproach(t, backwards, mid), 1)
    assert.equal(doorApproach(t, mid, { x, z: z - side * 0.124 }), 1)
    assert.equal(doorApproach(t, mid, { x, z: z + side * 0.959 }), 1)
    assert.equal(doorApproach(t, { x, z: z + side * 1.123 }, mid), 1)
  }
})

test('The elevator aligns across four floors with separate service space behind the car', () => {
  const shaft = selig.rooms.get('elevator-g').room
  for (const floor of selig.floors) {
    const { nav, model } = buildLevel(floor)
    const car = floor.rooms.find((r) => r.elevator)
    assert.deepEqual(car.points, shaft.points)
    const { x, z } = car.elevator
    const hall = floor.rooms.find((r) => r.selig === 'hall')
    assert.ok(z > hall.z1 && z - hall.z1 < 0.4)
    assert.ok(nav.canWalk({ x, z: hall.z }, { x, z: z + 1 }, 0.258))
    const east = floor.rooms.find((r) => r.selig === 'east')
    for (const flight of model.stairs.filter((s) => s.room === east.id)) {
      // A wall bracket projects about 19 cm from the outer rail.
      const lane = flight.start.x < flight.base.x ? -1 : 1
      const edge = flight.base.x + (lane * flight.w) / 2
      const wall = lane < 0 ? (east.hallBay?.stair ?? east.x0) : east.x1
      assert.ok(Math.abs(wall - edge) < 0.24)
    }
    if (floor.label === 'G') {
      assert.ok(model.openings.some((d) => d.from === 'lift-0' && d.to === 'wash-0' && d.x > car.x1))
      assert.ok(
        model.openings.some((d) => d.from === 'common-hall' && d.to === 'utility-0' && d.x < car.x0),
      )
    } else {
      const back = floor.rooms.find((r) => r.selig === 'utility')
      const end = { x: -1.006, z: 4.132 }
      assert.equal(roomAt(floor, end.x, end.z), back)
      assert.ok(nav.route(nav.targets.get(back.id), end).length > 1)
      assert.ok(nav.route(end, { x: 0.392, z: 2.61 }).length > 1)
    }
  }
})

test('Selig single leaves the entrance, aisle, sink and foot of the desk connected', () => {
  const { model, room, p, nav } = photoPlace(indoorViews.find((v) => v.code === 'suite'))
  const openings = model.windows.filter((w) => w.room === room.id)
  const ledges = model.pieces.filter((t) => t.room === room.id && t.mat === 'stone #b6a686')
  assert.equal(openings.length, 2)
  assert.equal(ledges.length, 2)
  for (const w of openings) {
    const q = ledges.find((t) => t.a === w.a)
    assert.ok(q && q.w > w.w && q.y > w.base && q.y < w.base + 0.1)
    assert.ok(Math.abs((q.x - w.x) * Math.cos(w.a) - (q.z - w.z) * Math.sin(w.a)) < 0.001)
  }
  const clear = 0.258
  assert.ok(nav.open(p.x, p.z, clear))
  for (const [x, z] of [
    [15.34, -3],
    [13.44, -3.82],
    [15.31, -2.256],
  ]) {
    assert.ok(nav.canWalk(p, { x, z }, clear))
    assert.ok(nav.canWalk({ x, z }, p, clear))
  }
  // Turn around the door jamb to reach points alongside the desk.
  for (const desk of [
    { x: 15.304, z: -2.019 },
    { x: 15.7, z: -1.965 },
  ]) {
    const path = nav.route(p, desk)
    assert.ok(path?.length > 1 && Math.hypot(path.at(-1).x - desk.x, path.at(-1).z - desk.z) < 0.16)
    for (let i = 1; i < path.length; i++) assert.ok(nav.canWalk(path[i - 1], path[i]))
  }
})

test('Guitar stand, bed, bags and other furniture in the corner single have separate footprints', () => {
  const { model, room } = photoPlace(indoorViews.find((v) => v.code === 'suite'))
  const items = model.obstacles.filter((item) => item.room === room.id && item.kind === 'furniture')
  assert.ok(items.length >= 11)
  // Project both rectangles onto all four edge normals.
  for (const [i, a] of items.entries())
    for (const b of items.slice(i + 1)) {
      const separate = [a.a, b.a, a.a + Math.PI / 2, b.a + Math.PI / 2].some((angle) => {
        const reach = (o) =>
          (Math.abs(Math.cos(o.a - angle)) * o.w + Math.abs(Math.sin(o.a - angle)) * o.d) * 0.5
        const distance = Math.abs((b.x - a.x) * Math.cos(angle) - (b.z - a.z) * Math.sin(angle))
        return distance >= reach(a) + reach(b) - 0.001
      })
      assert.ok(separate, `Furniture overlap near ${a.x}, ${a.z} with ${b.x}, ${b.z}`)
    }
})

import test from 'node:test'
import assert from 'node:assert/strict'
import { readLink } from '../src/links.js'
import { buildingById } from '../src/interior/catalog.js'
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
      // One blind light backs onto the modeled elevator core.
      if (x === -1.887) {
        assert.equal(pane, undefined)
        continue
      }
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
    const x = 0.61 + ((u - 819.75) * 12.575) / (1256 - 819.75)
    const z = -4.9 + ((v - 499) * 9.91) / (826 - 499)
    const p = bases.find((p) => Math.abs(p.x - x) < 0.18 && Math.abs(p.z - z) < 0.19)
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
    [5.196, 1.486],
    [7.699, 1.769],
    [6.361, 2.521],
    [5.94, 3.375],
    [12.817, 2.187],
    [10.095, 2.73],
  ]) {
    const path = nav.route(start, { x, z })
    assert.ok(nav.open(x, z, 0.258) && path.length >= 2)
    for (let k = 1; k < path.length; k++) assert.ok(nav.canWalk(path[k - 1], path[k], 0.258))
  }
})

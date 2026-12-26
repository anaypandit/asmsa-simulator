import test from 'node:test'
import assert from 'node:assert/strict'
import {
  stairX,
  stairRails,
  entryFloor,
  entryBase,
  entryTreads,
  entryEnd,
  entryStart,
} from '../src/pine-entry.js'
import { incline, slab, stations, planted, plantedLevel, soilStations, coping } from '../src/plaza-walk.js'
import { navigatorTo, clear } from '../src/route.js'
import { follow } from '../src/walk.js'
import { areaAt, pinView } from '../src/places.js'
import { lawnBarriers } from '../src/academic-lawn.js'
import { blocked, bounds, dist, flagpoles, surface, home } from '../src/campus.js'
import { datum } from '../src/elevation.js'
import {
  academicAxis,
  chapelAxis,
  cicAxis,
  driveEnclosure,
  pineAxis,
  pinePiers,
  world,
} from '../src/layout.js'
import {
  head,
  toe,
  middle,
  high,
  low,
  pitch,
  stairPoint,
  plazaPoint,
  plazaSteps,
  stepLights,
  rise,
  plazaPlanters,
} from '../src/cic-plaza.js'
import { chapelFlight } from '../src/landings.js'

// These are regression checks for the junction of two modeled surfaces.
// They measure agreement with our geometry, not real door-sill heights.
test('The entrance aprons and their thresholds agree across the opening', () => {
  const frame = { x: 0, z: 0, a: 0 }
  for (const [name, axis, u, v, top] of [
    ['North wing', frame, -80.51, -20.17, 213.181],
    ['North stair', frame, -80.97, -22.354, 213.214],
    ['South wing', frame, -80.51, 20.043, 213.204],
    ['South stair', frame, -80.97, 22.24, 213.239],
    ['Café north', frame, -41.98, -5.245, 213.15],
    ['Café south', frame, -41.98, 5.335, 213.15],
    ['CIC plaza doors', cicAxis, -7.943, -9.335, 195.276],
    ['CIC rear landing', cicAxis, 11.94, 18.21, 195.276],
    ['CIC outer walk', cicAxis, -7.76, -12.22, 195.28],
  ]) {
    for (const across of [-0.88, 0, 0.88]) {
      const [x, z] = axis === frame ? [u, v + across] : world(axis, u + across, v)
      assert.ok(Math.abs(surface(x, z) + datum - top) < 0.094, name + ' sill')
    }
  }
})
test('Three risers lead to an open chapel landing, with room behind the two pairs of supports', () => {
  for (const [a, b, y] of chapelFlight) {
    const [x, z] = world(chapelAxis, -0.21, (a + b) / 2)
    assert.equal(surface(x, z), y)
    assert.equal(blocked(x, z), false)
  }
  for (const u of [-1.043, 0.623]) assert.equal(blocked(...world(chapelAxis, u, 19.6)), false)
  for (const u of [-1.135, 1.048]) {
    assert.ok(blocked(...world(chapelAxis, u, 18.2)))
    assert.equal(blocked(...world(chapelAxis, u, 17.33), 0.6), false)
  }
  for (let v = 20.88; v > 17.19; v -= 0.04)
    assert.equal(blocked(...world(chapelAxis, -0.21, v), 0.6), false)
})
test('The five Pine Wing bays are open up to the set-back glazing and the six piers stay solid', () => {
  assert.equal(pinePiers.length, 6)
  for (let i = 0; i < pinePiers.length; i++) {
    const u = pinePiers[i]
    assert.ok(blocked(...world(pineAxis, u, 7.779)))
    if (!i) continue
    const mid = (pinePiers[i - 1] + u) / 2
    assert.equal(blocked(...world(pineAxis, mid, 7.31)), false)
    assert.ok(blocked(...world(pineAxis, mid, 6.596)))
  }
})
test('The CIC entrance has one open stair between planters and a continuous low wall beside it', () => {
  assert.equal(plazaSteps.length, 8)
  assert.equal(stepLights.length, 6)
  for (const [i, step] of plazaSteps.entries()) {
    const pair = stepLights.filter((l) => l.u === step.outer)
    assert.equal(pair.length, [0, 3, 6].includes(i) ? 2 : 0)
    for (const lamp of pair) {
      assert.ok(lamp.y < step.y && lamp.y > step.y - rise)
      assert.ok(Math.abs(lamp.v - middle) < 0.91)
    }
  }
  for (const r of [7.49, 8.32, 9.19, 9.61]) {
    for (const a of [-0.61, -0.35, -0.061, 0.235, 0.371])
      assert.ok(blocked(...plazaPoint(r, a)), 'Closed bed ' + [r, a])
    for (const [edge] of plazaPlanters) assert.ok(blocked(...stairPoint(r, edge)))
  }
  for (const side of [-0.56, 0, 0.56]) {
    let steps = 0,
      prev
    for (let u = head - 0.4; u <= toe + 0.5; u += 0.047) {
      const coords = stairPoint(u, middle + side)
      assert.ok(!blocked(...coords), 'Stair open at ' + coords)
      const y = surface(...coords)
      if (prev !== undefined && y < prev - 0.08) steps++
      prev = y
    }
    assert.equal(steps, 8)
  }
  assert.ok(Math.abs(surface(...stairPoint(toe + 0.06, middle)) - low) < 0.005)
  assert.ok(Math.abs(surface(...stairPoint(head - 0.25 * pitch, middle)) - high) < 0.005)
  const end = (u) => {
    const [x, z] = stairPoint(u, middle)
    return { x, z }
  }
  for (const [a, b] of [
    [head - 1, toe + 1.5],
    [toe + 1.5, head - 1],
  ]) {
    const path = navigatorTo(end(b))(end(a))
    assert.ok(path.length >= 2)
    assert.ok(path.slice(1).reduce((sum, next, i) => sum + dist(next, path[i]), 0) < 5.45)
  }
  for (const [x, z] of flagpoles) assert.ok(blocked(x, z))
})
test('Unobstructed walking samples do not cross a drop higher than a riser', () => {
  let sampled = 0
  // The controller advances in segments at most 13 cm long. Test a
  // campus-wide 25 cm lattice plus a denser grid at the entrances.
  function sweep(x0, z0, x1, z1, step) {
    for (let z = z0; z < z1; z += step)
      for (let x = x0; x < x1; x += step) {
        if (blocked(x, z)) continue
        const y = surface(x, z)
        if (
          (!blocked(x + 0.13, z) && Math.abs(surface(x + 0.13, z) - y) > 0.225) ||
          (!blocked(x, z + 0.13) && Math.abs(surface(x, z + 0.13) - y) > 0.225)
        )
          assert.fail('abrupt change near ' + x + ', ' + z)
        sampled++
      }
  }
  sweep(...bounds, 0.25)
  sweep(36, -8, 43, -2, 0.04)
  sweep(125, 47, 146, 78, 0.06)
  sweep(100, 93, 146, 119, 0.061)
  sweep(-86, -21, -79, 21, 0.09)
  assert.ok(sampled > 480000)
})

test('The plaza incline uses the same grade for the slab and the controller', () => {
  assert.equal(stations.length, 13)
  for (const { vertices } of slab) {
    const [x, y, z] = vertices[0].map((_, i) => vertices.reduce((s, p) => s + p[i] / 3, 0))
    assert.ok(Math.abs(surface(x, z) - y) < 0.0001)
  }
  const levels = incline.map(([x, z]) => surface(x, z) + datum)
  assert.ok(levels[1] > 193.74 && levels[1] < 193.87)
  assert.ok(Math.abs(levels[10] - 193.05) < 0.04)
  assert.ok(levels.at(-2) < 192.32 && levels.at(-2) > 192.18)
  for (let i = 2; i < levels.length; i++) {
    const [x, z] = incline[i - 1],
      [u, v] = incline[i]
    assert.ok(clear({ x, z }, { x: u, z: v }, 0.6))
    assert.ok(levels[i] <= levels[i - 1] + 0.003)
  }
})
test('The planner takes the curved incline from either end and rounds the elbow', () => {
  const points = incline.map(([x, z]) => ({ x, z }))
  for (const [start, goal] of [
    [points[0], points.at(-1)],
    [points.at(-1), points[0]],
  ]) {
    const plan = navigatorTo(goal)
    for (const fps of [12, 30, 60]) {
      const p = { ...start, yaw: 0, face: 0 },
        trail = plan(p).slice(1)
      let near = Infinity
      for (let ticks = 0; ticks < fps * 12 && trail.length; ticks++) {
        const y = surface(p.x, p.z)
        assert.ok(follow(p, trail, 3.5 / fps, 1 / fps))
        assert.ok(Math.abs(surface(p.x, p.z) - y) < 0.12)
        near = Math.min(near, dist(p, points[10]))
      }
      assert.ok(near < 0.86 && dist(p, goal) < 0.01)
    }
  }
})

test('The steps in the CIC retaining wall are solid and the drive stays clear to Whittington', () => {
  for (const w of driveEnclosure)
    for (let k = -4; k <= 4; k++) assert.ok(blocked(...world(w, (w.w * k) / 9, 0)))
  const where = (u, v) => {
    const [x, z] = world(cicAxis, u, v)
    return { x, z }
  }
  const points = [
    [-21, 25.99],
    [-10.42, 25.22],
    [4.9, 24.12],
    [16.37, 23.34],
    [22.47, 22.81],
  ].map((p) => where(...p))
  for (let i = 1; i < points.length; i++) assert.ok(clear(points[i - 1], points[i], 0.6))
  assert.equal(blocked(...world(cicAxis, -18.73, 14.56)), true)
  assert.equal(blocked(...world(cicAxis, -21.04, 13.2), 0.6), false)
})

test('The Pine Street stair passes between two piers with a rail on each side', () => {
  const where = (u, v) => world(academicAxis, u, v)
  assert.equal(entryTreads.length, 5)
  let floor = entryBase
  for (const [start, end, height] of entryTreads) {
    assert.ok(height > floor && height - floor < 0.16)
    for (const d of [-0.49, 0, 0.49]) {
      const [x, z] = where(stairX + d, (start + end) / 2)
      assert.equal(blocked(x, z, 0.36), false)
      assert.ok(Math.abs(surface(x, z) - height) < 1e-6)
    }
    floor = height
  }
  assert.equal(floor, entryFloor)
  for (const rail of stairRails)
    for (let v = entryStart; v < entryEnd; v += 0.082) assert.ok(blocked(...where(rail, v)))
  assert.ok(blocked(...where(stairX, -31.32)))
  const point = (v) => {
    const [x, z] = where(stairX, v)
    return { x, z }
  }
  for (const direction of [1, -1]) {
    const [from, to] = direction > 0 ? [point(-17.632), point(-8.38)] : [point(-8.38), point(-17.632)]
    const plan = navigatorTo(to)
    for (const fps of [12, 30, 60]) {
      const p = { ...from, yaw: 0, face: 0 },
        trail = plan(p).slice(1)
      let near = Infinity
      for (let tick = 0; tick < fps * 7 && trail.length; tick++) {
        const y = surface(p.x, p.z)
        assert.ok(follow(p, trail, 3.5 / fps, 1 / fps))
        assert.ok(Math.abs(surface(p.x, p.z) - y) < 0.17)
        near = Math.min(near, dist(p, point(-15.76)))
      }
      assert.ok(near < 0.454 && dist(p, to) < 0.01)
    }
  }
})
test('The retained planting bank meets the last two pavement edges and the three stepped returns', () => {
  assert.equal(coping.length, 4)
  for (let i = 1; i < coping.length; i++) assert.ok(coping[i] < coping[i - 1])
  assert.equal(planted.length, 2 * (soilStations.length - 1))
  for (const { vertices } of planted) {
    const [x, y, z] = [0, 1, 2].map((i) => vertices.reduce((a, v) => a + v[i], 0) / 3)
    assert.ok(Math.abs(plantedLevel(x, z) - y) < 0.00001)
  }
  for (const i of [11, 12]) assert.deepEqual(soilStations[i][0], stations[i][0])
})

test('The west brick blades separate two reachable thresholds in each wing', () => {
  for (const side of [-1, 1]) {
    const shift = side < 0 ? 0 : -0.116
    const at = (t) => side * (t + shift)
    assert.ok(blocked(-81.37, at(21.346), 0.03))
    for (const z of [at(20.165), at(22.321)]) {
      let y = surface(-83, z)
      for (let x = -83; x < -80.872; x += 0.041) {
        assert.ok(!blocked(x, z, 0.465))
        const next = surface(x, z)
        assert.ok(Math.abs(next - y) < 0.035)
        y = next
      }
      assert.ok(blocked(-79.916, z, 0.015))
    }
  }
})

test('The Whittington pins face the CIC opening and east lawn, keeping the hedge and planter solid', () => {
  for (const barrier of lawnBarriers) assert.ok(blocked(barrier.x, barrier.z))
  for (const [x, z, area, detail] of [
    [137.8, 56.2, 'Creativity & Innovation Complex', 'Whittington stair'],
    [142, 47, 'Academic Building', 'east lawn'],
  ]) {
    const pin = pinView(x, z)
    assert.ok(pin.framed)
    assert.ok(pin.area.endsWith(detail))
    assert.equal(areaAt(x, z), area)
    assert.equal(blocked(x, z, 0.8), false)
    const path = navigatorTo({ x, z })(home)
    assert.ok(path.length >= 2)
    assert.ok(dist(path.at(-1), { x, z }) < 0.05)
  }
  const delta = surface(136.6, 46.4) - surface(137.23, 46.4)
  assert.ok(delta > 0.44 && delta < 0.72)
})

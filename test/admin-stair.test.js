import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { surface } from '../src/campus.js'
import { datum } from '../src/elevation.js'
import { cabAxis, world, local } from '../src/layout.js'
import { pineLights } from '../src/office-entry.js'
import { courtStair, stepAxis } from '../src/path-stairs.js'
import { wayfinding, buildLevel } from '../src/interior/level.js'
import { buildingById } from '../src/interior/catalog.js'
import { indoorViews, photoPlace } from '../src/interior/viewpoints.js'
import { sightLines } from '../src/interior/sight.js'
import { roomProjection } from '../tools/room-projection.js'
import { exhibitMarks, secondExhibitView } from '../tools/exhibit-landmarks.js'

const shot = indoorViews.find((s) => s.code === 'exhibits')
const building = buildingById('administration')
const close = (a, b) => assert.ok(Math.abs(a - b) < 0.0001, a + ' vs ' + b)

test('Both angles on the Pine Street exhibits line up with visible shelf edges and stair details', () => {
  const { model, p, nav } = photoPlace(shot)
  assert.ok(sightLines(model)(p.x, p.z, p.yaw, p.pitch).rooms.has('office-stair1'))
  const [x, , z] = secondExhibitView.pose
  assert.ok(nav.open(x, z))
  assert.ok(nav.canWalk(p, { x, z }))
  for (const [second, count, median, max] of [
    [false, 46, 2.8, 10.5],
    [true, 33, 2, 5],
  ]) {
    const stats = roomProjection(
      'exhibits',
      1024,
      exhibitMarks(second),
      second ? secondExhibitView : undefined,
    )
    assert.equal(stats.n, count)
    assert.ok(stats.median < median && stats.maximum < max, JSON.stringify(stats))
  }
})

test('The path climbs each of the 24 lower risers and changes levels on the same physical tread', () => {
  const [lower, higher] = building.floors.map((f) => buildLevel(f))
  const [up] = lower.model.stairs
  const down = higher.model.stairs.find((s) => s.sign === -1)
  assert.ok(up.straight && down.straight)
  assert.equal(up.steps, 24)
  assert.equal(down.steps, 24)
  close(up.travel, 6.961)
  const map = wayfinding(building.floors[0]).stairs[0]
  assert.equal(map.steps, 23)
  close(up.middle.x, down.middle.x)
  close(up.middle.z, down.middle.z)
  assert.ok(higher.model.pieces.some((p) => p.room === 'pine-lobby' && p.layer === 'administration-1'))
  const lo = building.floors[0].base,
    hi = building.floors[1].base
  const flights = [lower, higher]
  for (const offset of [-0.437, 0, 0.437]) {
    let last,
      index = 0
    for (let j = 0; j <= 24; j++) {
      const [x, z] = local(cabAxis, 0.959 + offset, 43.751 - ((j - 0.5) * up.travel) / 23)
      if (last && up.crossed({ x, z }, last)) index++
      const { nav } = flights[index]
      assert.ok(nav.open(x, z), String(j))
      const elevation = nav.upright(x, z) + building.floors[index].base
      close(elevation, lo + ((hi - lo) * j) / 24)
      last = { x, z }
    }
    assert.equal(index, 1)
  }
  const [x, z] = local(cabAxis, 0.959, 41.27)
  assert.ok(!down.crossed({ x, z }, down.turn))
  assert.ok(higher.nav.upright(x, z) > 2)
})

test('A map tap near either stair transfer has a reachable floor at the correct height', () => {
  const levels = building.floors.map((f) => buildLevel(f))
  const spacing = 0.18
  for (const [i, f] of building.floors.entries()) {
    const { model, nav } = levels[i]
    let transfers = 0
    for (let a = 0; a <= Math.ceil(f.w / spacing); a++)
      for (let b = 0; b <= Math.ceil(f.d / spacing); b++) {
        const p = { x: f.x0 + a * spacing, z: f.z0 + b * spacing }
        if (!nav.open(p.x, p.z, 0.258) || nav.nearest(p, 0.014) >= 0) continue
        const flight = model.stairs.find((s) => s.crossed(p, s.turn))
        assert.ok(flight, f.id + ' has an isolated point ' + JSON.stringify(p))
        const adjacent = levels[i + flight.sign]
        assert.ok(adjacent.nav.nearest(p, 0.014) >= 0)
        const before = flight.straight ? p : flight.turn
        close(
          f.base + nav.upright(before.x, before.z),
          adjacent.model.floor.base + adjacent.nav.upright(p.x, p.z),
        )
        transfers++
      }
    assert.ok(transfers > 0)
  }
})

test('The lower west panes climb with the outdoor stair and register on both walls', () => {
  const { model } = buildLevel(building.floors[0])
  const panes = model.windows.filter((p) => p.room === 'office-stair1')
  assert.equal(panes.length, pineLights.length)
  assert.equal(panes.length, 6)
  for (const p of panes) {
    const [x, z] = world(cabAxis, p.x, p.z)
    const expected = pineLights.find((g) => Math.abs(g.center - z) < 0.003)
    assert.ok(expected)
    close(x, -0.16)
    close(expected.width, p.w)
    close(expected.base, p.base + model.floor.base)
    close(expected.top, p.head + model.floor.base)
    const step = courtStair(stepAxis, z - p.w / 2)
    assert.ok(step !== null && expected.base > datum + step)
  }
})

test('Flagpole steps retain the measured grade across both landings', () => {
  const file = new URL('../docs/pine-step-control.csv', import.meta.url)
  const samples = readFileSync(file, 'utf8').trim().split(/\r?\n/).slice(1)
  const errors = samples
    .map((line) => {
      const [x, z, h] = line.split(',').map(Number)
      const y = courtStair(x, z)
      assert.ok(y !== null)
      close(y, surface(x, z))
      return Math.abs(datum + y - h)
    })
    .sort((a, b) => a - b)
  assert.equal(errors.length, 53)
  assert.ok(errors[26] < 0.032 && errors[47] < 0.072 && errors.at(-1) < 0.17)
})

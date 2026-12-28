import test from 'node:test'
import assert from 'node:assert/strict'
import { home, dist } from '../src/campus.js'
import { navigatorTo } from '../src/route.js'
import { buildingById } from '../src/interior/catalog.js'
import { previewCache, previewTrip } from '../src/interior/preview.js'
import { indoorLeg, trip } from '../src/interior/trips.js'
import { stepInside, visit, walkToRoom } from '../src/interior/visit.js'
import { stepRide } from '../src/interior/rides.js'

const student = buildingById('student-center')
const academic = buildingById('academic-building')
const hall = buildingById('selig-hall')
const chapel = buildingById('auditorium')
const quiet = () => {}
function preview(a, b, id, prefs = {}, cache) {
  const sequence = previewTrip(a, home, b, id, prefs, cache)
  let result = sequence.next()
  while (!result.done) result = sequence.next()
  return result.value
}
const point = ({ x, z }) => ({ x, z })
const kinds = (v) => v.steps.map((s) => s.kind)

test('A preview can be abandoned or changed without replacing a walk, car or furnished scene', () => {
  const a = visit(student, 'reading')
  assert.ok(walkToRoom(a, 'atrium', 'Lobby'))
  const goal = a.goal,
    trail = structuredClone(a.trail),
    p = structuredClone(a.p)
  const pieces = a.model.pieces.length
  const session = previewCache()
  const seq = previewTrip(a, home, academic, 'entry', {}, session)
  assert.equal(seq.next().done, false)
  seq.return()
  const other = preview(a, student, 'n2hub', {}, session)
  assert.deepEqual(kinds(other), ['room'])
  assert.deepEqual(other.steps[0].line, a.nav.route(p, a.nav.targets.get('n2hub')).map(point))
  assert.deepEqual(a.p, p)
  assert.equal(a.goal, goal)
  assert.deepEqual(a.trail, trail)
  assert.equal(a.model.pieces.length, pieces)
  assert.ok(pieces > 100)
  assert.ok(!a.ride)
})

test('A route crosses the same outdoor paths and the correct chapel passage, with archives kept separate', () => {
  const a = visit(student, 'reading')
  const route = preview(a, chapel, 'balcony')
  const expected = trip(a, home, chapel, 'balcony')
  assert.deepEqual(route.legs, expected)
  const ground = route.steps.find((s) => s.kind === 'outside')
  const [exit, entrance] = expected
  assert.deepEqual(ground.line, navigatorTo(entrance.apron)(exit.apron).map(point))
  assert.equal(route.steps.at(-2).building, hall)
  assert.equal(route.steps.at(-2).kind, 'link')
  assert.equal(route.steps.at(-1).floor, chapel.rooms.get('balcony').floor)
  const lawn = preview(null, student, 'reading')
  assert.equal(lawn.steps[0].kind, 'outside')
  assert.deepEqual(lawn.steps[0].line[0], point(home))
  const archive = buildingById('cedar-wing')
  assert.equal(preview(a, archive, archive.entry), undefined)
  assert.equal(preview(visit(archive, 'l1-garage'), archive, 'l2-main'), undefined)
  assert.equal(preview(null, buildingById('wellness'), 'welcome'), undefined)
})

test('Preview distances follow the moving visitor across stairs, lifts and a historical layout', () => {
  for (const [building, start, end] of [
    [student, 'atrium', 'reading'],
    [student, 'reading', student.entry],
    [academic, 'entry', 'a5-math-5'],
    [chapel, 'balcony', 'stage'],
    [buildingById('hospital-steps'), 'l1-entry', 'l7-tower'],
  ])
    for (const elevators of [false, true]) {
      const a = visit(building, start),
        prefs = { elevators, flat: elevators }
      const v = preview(a, building, end, prefs)
      assert.ok(v.distance > 0)
      const lift = elevators && [student, academic].includes(building)
      if (a.floor !== building.rooms.get(end).floor)
        assert.ok(kinds(v).includes(lift ? 'elevator' : 'stairs'))
      for (const [i, s] of v.steps.entries()) {
        assert.ok(s.line.length)
        if (s.kind === 'stairs') assert.deepEqual(s.line.at(-1), v.steps[i + 1].line[0])
      }
      assert.ok(indoorLeg(a, v.legs[0], end, null, { prefs, note: quiet, notice: quiet }))
      let distance = 0
      for (let i = 0; i < 5500 && (a.goal || a.ride); i++) {
        const p = point(a.p)
        if (a.ride) stepRide(a, 0.036, prefs, quiet, quiet)
        else stepInside(a, 0.036, () => 0, { x: 0, y: 0 }, true, prefs, quiet, quiet)
        distance += dist(p, a.p)
      }
      assert.equal(a.room.id, end)
      assert.ok(dist(a.p, v.steps.at(-1).line.at(-1)) < 0.13)
      // At speed, the simulation can round a corner during a single tick.
      assert.ok(
        Math.abs(distance - v.distance) < 0.29 + v.distance * 0.012,
        [start, end, elevators, distance, v.distance].join(' '),
      )
    }
})

test('An Administration walk weighs the gallery and stairs on both sides of the entrance', () => {
  const b = buildingById('administration'),
    cache = previewCache()
  const lower = preview(null, b, 'office-end2', {}, cache)
  assert.equal(lower.legs[0].entry.door.id, 'court')
  assert.deepEqual(kinds(lower), ['outside', 'room'])
  const stairs = preview(null, b, 'office-end3', {}, cache)
  assert.equal(stairs.legs[0].entry.door.id, 'landing')
  assert.equal(stairs.steps[0].stairOnly, true)
  const prefs = { elevators: true }
  const car = preview(null, b, 'office-end3', prefs, cache)
  assert.equal(car.legs[0].entry.door.id, 'court')
  assert.deepEqual(kinds(car), ['outside', 'elevator', 'room'])
  assert.ok(car.distance > stairs.distance + 30)
  assert.deepEqual(car.legs, trip(null, home, b, 'office-end3', prefs))
  assert.deepEqual(point(car.steps.at(-1).line.at(-1)), point(stairs.steps.at(-1).line.at(-1)))
})

test('An elevator trip also avoids the outdoor flights when leaving and approaching a second building', () => {
  const here = visit(buildingById('administration'), 'office-end3')
  const cic = buildingById('cic'),
    cache = previewCache()
  const regular = preview(here, cic, cic.entry, {}, cache)
  const accessible = preview(here, cic, cic.entry, { elevators: true }, cache)
  // The straight indoor flight now makes the street door closer
  // for the CIC. The upper landing still wins toward the auditorium.
  assert.equal(regular.legs[0].entry.door.id, 'street')
  assert.equal(regular.legs[1].entry.door.id, 'terrace')
  assert.deepEqual(kinds(regular).slice(0, 3), ['stairs', 'stairs', 'exit'])
  const hallWalk = preview(here, chapel, chapel.entry, {}, cache)
  assert.equal(hallWalk.legs[0].entry.door.id, 'landing')
  assert.equal(hallWalk.steps[0].stairOnly, true)
  const hallRide = preview(here, chapel, chapel.entry, { elevators: true }, cache)
  assert.equal(hallRide.legs[0].entry.door.id, 'court')
  assert.ok(!hallRide.steps.some((s) => s.stairOnly))
  assert.ok(kinds(hallRide).includes('elevator'))
  assert.ok(regular.steps.some((s) => s.kind === 'outside' && s.stairOnly))
  assert.ok(!accessible.steps.some((s) => s.stairOnly))
  assert.equal(accessible.legs[1].entry.door.id, 'plaza')
  assert.ok(kinds(accessible).includes('elevator'))
  const upper = preview(null, cic, 'terrace-landing', { elevators: true }, cache)
  assert.equal(upper.legs[0].entry.door.id, 'plaza')
  assert.ok(kinds(upper).includes('elevator'))
})

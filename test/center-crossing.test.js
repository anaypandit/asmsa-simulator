import test from 'node:test'
import assert from 'node:assert/strict'
import { sites, home, dist, blocked } from '../src/campus.js'
import { clear, navigatorTo } from '../src/route.js'
import { previewCache } from '../src/interior/preview.js'
import { acrossCenter, crossingRoute } from '../src/interior/court-route.js'
import { indoorLeg } from '../src/interior/trips.js'
import { visit, stepInside, stopInside } from '../src/interior/visit.js'
import { stepRide } from '../src/interior/rides.js'

const cache = previewCache()
const court = sites[9],
  lawn = sites[0]
const quiet = () => {}
const keys = () => 0
const sum = (line) => line.slice(1).reduce((n, p, i) => n + dist(line[i], p), 0)
function preview(a, b, prefs = {}) {
  const plan = crossingRoute(a, b, navigatorTo(b)(a), prefs, cache)
  let next
  do {
    next = plan.next()
  } while (!next.done)
  return next.value
}
test('The court alternative is only offered across the building where it saves walking', () => {
  for (const [a, b] of [
    [home, lawn],
    [court, { x: -55, z: 0 }],
    [sites[5], sites[4]],
  ]) {
    assert.ok(!acrossCenter(a, b))
    assert.equal(preview(a, b), undefined)
  }
  const pending = crossingRoute(home, court, navigatorTo(court)(home), {}, cache)
  assert.ok(!pending.next().done)
  pending.return()
  assert.equal(pending.next().value, undefined)
  for (const [a, b] of [
    [home, court],
    [sites[2], court],
    [sites[3], court],
    [court, sites[1]],
    [court, lawn],
  ]) {
    const v = preview(a, b)
    assert.ok(v.distance + 5 < v.outdoors)
    assert.deepEqual(
      v.legs.map((l) => l.kind),
      ['outside', 'exit', 'outside'],
    )
    const indoor = v.line.filter((p) => p.indoor)
    assert.ok(indoor.length > 3)
    assert.ok(indoor.every((p) => p.x < 0 && p.x > -41 && Math.abs(p.z) < 13))
    assert.ok(dist(v.line[0], a) < 1e-7 && dist(v.line.at(-1), b) < 1e-7)
    for (let i = 1; i < v.line.length; i++) {
      const p = v.line[i - 1],
        q = v.line[i]
      if (!p.indoor && !q.indoor) assert.ok(clear(p, q))
    }
  }
})

function cross(a, b, prefs, look = false) {
  const v = preview(a, b, prefs)
  const [{ entry, apron }, exit, last] = v.legs
  assert.equal(v.lift, prefs.elevators)
  assert.ok(!blocked(apron.x, apron.z))
  const place = visit(entry.building, entry.door.from, null, entry)
  let done = false
  const onward = () => {
    done = true
  }
  assert.ok(indoorLeg(place, exit, b.name, onward, { prefs, note: quiet, notice: quiet }))
  const outdoor = sum(navigatorTo(apron)(a)) + sum(navigatorTo(last.apron)(exit.apron))
  let walked = outdoor,
    level = 0,
    basePitch = place.p.pitch
  const floors = new Set()
  for (let i = 0; i < 3700 && !done; i++) {
    floors.add(place.floor.label)
    const start = { x: place.p.x, z: place.p.z }
    if (place.ride) stepRide(place, 0.034, prefs, quiet, quiet)
    else {
      if (place.goal?.levelOut && look && !level) {
        place.p.pitch = 0.292
        place.free = true
        basePitch = place.p.pitch
      }
      const leveling = place.goal?.levelOut
      stepInside(place, 0.034, keys, { x: 0, y: 0 }, true, prefs, quiet, quiet)
      if (leveling) {
        level += 0.034
        if (prefs.reduced || look) assert.equal(place.p.pitch, basePitch)
        else if (level > 1.12) assert.ok(Math.abs(place.p.pitch - 0.152) < 0.006)
      }
    }
    walked += dist(start, place.p)
  }
  assert.ok(done)
  assert.equal(place.room.id, exit.room)
  assert.equal(place.floor, exit.entry.floor)
  assert.equal(floors.has('B1'), !prefs.elevators)
  if (!prefs.elevators) assert.ok(level > 1.12)
  assert.ok(Math.abs(v.distance - walked) < 1.67)
  return v
}
test('The player crosses both ways with stairs or a lift and levels the camera after the last stair', () => {
  for (const [a, b] of [
    [lawn, court],
    [court, lawn],
  ]) {
    const stairs = cross(a, b, { elevators: false })
    const ride = cross(a, b, { elevators: true })
    // New seating by the café doors leaves a more direct path to the hall.
    assert.ok(Math.abs(stairs.distance - 125) < 2)
    assert.ok(Math.abs(ride.distance - 103.6) < 2)
    assert.ok(stairs.distance - ride.distance > 20 && stairs.distance - ride.distance < 23)
    cross(a, b, { elevators: false, reduced: true })
    cross(a, b, { elevators: false }, true)
  }
})
test('Cancelling indoors drops the remaining crossing', () => {
  const [{ entry }, exit] = preview(lawn, court).legs
  const a = visit(entry.building, entry.door.from, null, entry)
  assert.ok(indoorLeg(a, exit, court.name, () => assert.fail('old route ran')))
  stopInside(a)
  assert.ok(!a.goal && !a.trail.length)
  stepInside(a, 0.042, keys, { x: 0, y: 0 }, true, {}, quiet, quiet)
  assert.equal(a.floor, entry.floor)
})

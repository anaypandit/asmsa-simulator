import test from 'node:test'
import assert from 'node:assert/strict'
import { directory, buildingById } from '../src/interior/catalog.js'
import { indoorLeg } from '../src/interior/trips.js'
import { visit, atDoor, getRoom, stepInside, stopInside } from '../src/interior/visit.js'
import { elevatorAt, stops, takeElevator, stepRide } from '../src/interior/rides.js'
import { sliders, sliderOpening, sliderPosition } from '../src/interior/sliders.js'

const silent = () => {}
const still = { x: 0, y: 0 }
const campus = directory.filter((b) => b.group === 'campus')
const cabs = campus.flatMap((building) =>
  [...building.rooms.values()].filter((v) => v.room.elevator).map((stop) => ({ ...stop, building })),
)

function board(a, car, floor, options = {}) {
  const boarding = a.model.actions.find((q) => q.to === car.id && q.room === car.elevator.landing)
  Object.assign(a.p, boarding)
  a.room = getRoom(a)
  assert.equal(a.room.id, car.elevator.landing)
  assert.equal(elevatorAt(a)?.id, car.id)
  assert.ok(takeElevator(a, car, floor, options, silent, silent))
}

test('All twenty-six stops have clear aligned openings and actions on both sides', () => {
  assert.equal(cabs.length, 26)
  assert.ok(
    directory
      .filter((b) => b.group !== 'campus')
      .every((b) => b.floors.every((f) => f.rooms.every((r) => !r.elevator))),
  )
  for (const { building, room } of cabs) {
    const a = visit(building, room.id)
    const e = room.elevator
    assert.equal(atDoor(a)?.to, room.id)
    const calls = a.model.actions.filter((d) => d.to === room.id)
    assert.equal(calls.length, 2)
    for (const call of calls) {
      assert.ok(a.nav.canWalk(a.p, call))
      assert.ok(a.nav.canWalk(call, a.p))
    }
    const d = a.model.openings.find((d) => d.to === room.id)
    assert.ok(
      d.h >= e.head - 0.00001 && d.w >= e.width - 0.00001 && Math.hypot(d.x - e.x, d.z - e.z) < 0.00001,
    )
    const door = sliders(a.model).find((d) => d.d.id === room.id)
    assert.equal(sliderOpening(door, a.p, null, false), 1)
    for (const side of [-1, 1]) {
      const out = {}
      sliderPosition(door, side, 1, out)
      const centre = (out.x - e.x) * door.c - (out.z - e.z) * door.s + (side * e.width) / 4
      assert.ok(Math.abs(centre) - e.width / 4 >= e.width / 2, 'Open panels obstruct ' + room.id)
    }
  }
})

test('All floor pairs board via a real walk, close before travel and reopen on the selected level in the same car', () => {
  let journeys = 0
  for (const { building, room, floor } of cabs) {
    for (const dest of stops(building, room)) {
      if (dest.floor === floor) continue
      const a = visit(building, room.id)
      board(a, room, dest.floor)
      const dt = [0.0167, 0.034, 0.089][journeys % 3]
      for (let i = 0; a.goal && i < 250; i++) stepInside(a, dt, () => 0, still, false, {}, silent, silent)
      const leg = building.id + ' ' + room.id + ' to ' + dest.floor.label
      assert.ok(a.ride, 'Boarding ' + leg)
      assert.equal(a.room.id, room.id)
      assert.equal(a.ride.open, 1)
      let closed = false
      const history = new Set()
      for (let i = 0; a.ride && i < 500; i++) {
        const prev = a.floor
        history.add(a.ride.display)
        stepRide(a, dt, {}, silent, silent)
        if (a.ride?.open === 0) closed = true
        if (a.floor !== prev) {
          assert.ok(closed)
          assert.ok(a.ride.open < 0.04, 'Moved with the doors open ' + leg)
        }
      }
      assert.ok(!a.ride && closed)
      assert.ok(history.has(floor.label) && history.has(dest.floor.label))
      assert.equal(a.floor.id, dest.floor.id)
      assert.equal(getRoom(a).id, dest.room.id)
      assert.equal(elevatorAt(a).id, dest.room.id)
      assert.ok(a.nav.open(a.p.x, a.p.z))
      const exit = a.model.actions.find(
        (q) => q.to === dest.room.id && q.room === dest.room.elevator.landing,
      )
      assert.ok(a.nav.canWalk(a.p, exit), leg)
      journeys++
    }
  }
  assert.equal(journeys, 100)
})

test('The same car can be ridden instantly on plans or with reduced motion. A walking input cancels boarding.', () => {
  const b = buildingById('student-center')
  const room = b.rooms.get('elevator-b2').room
  for (const options of [{ flat: true }, { reduced: true }, {}]) {
    const a = visit(b, room.id)
    const top = b.floors.at(-1)
    board(a, room, top, options)
    if (a.goal) {
      stepInside(a, 0.016, (key) => Number(key === 'KeyS'), still, false, options, silent, silent)
      assert.equal(a.room.id, 'tower')
      assert.equal(a.floor.label, 'B2')
    } else {
      assert.equal(a.floor, top)
      assert.equal(getRoom(a).id, 'elevator-3')
    }
    assert.ok(!a.goal && !a.ride)
  }
})
test('Boarded players retain their camera, and skipping a ride lands only once', () => {
  const a = visit(buildingById('academic-building'), 'elevator-a-b')
  a.p.yaw = -0.924
  const { x, z, yaw } = a.p
  const take = () => takeElevator(a, a.room, a.building.floors.at(-1), {}, silent, silent)
  assert.ok(take())
  assert.equal(take(), false)
  stepRide(a, 0.1, {}, silent, silent, true)
  const model = a.model
  stepRide(a, 0.1, {}, silent, silent, true)
  assert.ok(a.model === model && !a.ride)
  assert.equal(a.room.id, 'elevator-a-5')
  assert.deepEqual([a.p.x, a.p.z, a.p.yaw], [x, z, yaw])
})

test('Guided walks can take the lift in every active building and continue beyond the landing', () => {
  let trips = 0
  for (const b of campus) {
    if (!b.floors.some((f) => f.rooms.some((r) => r.elevator))) continue
    for (const [i, start] of b.floors.entries()) {
      const goal = b.floors.at(i - 1)
      const a = visit(b, start.main || start.rooms[0].id)
      const end = goal.main || goal.rooms[0].id
      for (const [k, prefs] of [
        { elevators: true },
        { elevators: true, reduced: true },
        { elevators: true, flat: true },
      ].entries()) {
        const sim = k ? visit(b, start.main || start.rooms[0].id) : a
        const message = b.id + ' ' + start.label + ' to ' + end + ' ' + k
        const log = []
        const show = (msg) => log.push(msg)
        assert.ok(
          indoorLeg(sim, { kind: 'room', room: end }, end, null, { prefs, note: silent, notice: show }),
          message,
        )
        for (let n = 0; n < 3000 && (sim.goal || sim.ride); n++) {
          if (sim.ride) stepRide(sim, 0.048, prefs, silent, show)
          else stepInside(sim, 0.048, () => 0, still, false, prefs, silent, show)
        }
        assert.ok(!sim.goal && !sim.ride, message)
        assert.ok(
          log.some((q) => q.startsWith('Floor ' + goal.label + ' · ' + goal.name)),
          message + ' ' + log.join(),
        )
        assert.equal(sim.room.id, end, message)
        trips++
      }
    }
  }
  assert.equal(trips, 60)
})
test('Cancelling the pending onward walk keeps the player in the receiving car', () => {
  const a = visit(buildingById('student-center'), 'elevator-b2')
  const travel = { prefs: {}, note: silent, notice: silent }
  assert.ok(indoorLeg(a, { kind: 'room', room: 'reading' }, 'Library', null, travel))
  assert.ok(a.ride?.onward)
  stopInside(a)
  stepRide(a, 0.012, {}, silent, silent, true)
  assert.ok(!a.goal && !a.ride)
  assert.equal(getRoom(a).id, 'elevator-2')
})

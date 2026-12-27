import { atDoor, walkToRoom, stopInside } from './visit.js'
import { buildLevel } from './level.js'
import { turn } from '../walk.js'
import { clamp } from './model.js'

// Keep the picker tied to a particular car, even when there are two
// side by side. Historical lobbies retain the archival floor guide.
export function elevatorAt(a, action = atDoor(a)) {
  if (a.nav.through) return
  if (a.room.elevator) return a.room
  if (action?.kind === 'floors' && action.to) {
    const car = a.building.rooms.get(action.to)
    if (car?.floor === a.floor && car.room.elevator) return car.room
  }
}
export function stops(building, car) {
  const line = car.elevator.line
  const options = []
  for (const floor of building.floors) {
    const room = floor.rooms.find((r) => r.elevator?.line === line)
    if (room) options.push({ room, floor })
  }
  return options
}
function arrive(a, r) {
  const { room, floor } = r.destination
  const next = buildLevel(floor, a.model.setup)
  const point = next.nav.targets.get(room.id)
  // The shaft centres coincide. Keep a manually chosen viewpoint if
  // it is safe in the receiving car as well.
  if (!r.stay || !next.nav.open(a.p.x, a.p.z)) {
    Object.assign(a.p, point)
    a.p.face = a.p.yaw
  }
  Object.assign(a, next, { floor, room })
  r.id = room.id
  r.docked = true
}

const ease = (x) => x * x * (3 - 2 * x)
export function stepRide(a, dt, prefs, note, notice, skip = false) {
  const r = a.ride
  if (!r) return
  const fast = skip || prefs.flat || prefs.reduced
  r.time += dt
  const elapsed = fast ? 100 : r.time
  const shut = clamp((elapsed - r.delay) / 0.568, 0, 1)
  const run = (elapsed - r.delay - 0.568) / r.duration
  const progress = ease(clamp(run, 0, 1))
  const release = clamp(((run - 1) * r.duration) / 0.612, 0, 1)
  r.open = 1 - ease(shut) + ease(release)
  r.display = r.labels[Math.round(r.from + (r.to - r.from) * progress)]
  if (r.turn && !fast && !a.free) {
    a.p.yaw = turn(a.p.yaw, r.turn.yaw, 6.4, dt)
    a.p.face = turn(a.p.face, r.turn.yaw, 7.2, dt)
    a.p.pitch += (r.turn.pitch - a.p.pitch) * (1 - Math.exp(-dt * 6))
  }
  if (run >= 0.97 && !r.docked) {
    arrive(a, r)
    if (!fast) note(798, 0.219, 0.029)
  }
  if (release >= 1) {
    a.ride = null
    a.free = false
    notice('Floor ' + a.floor.label + ' · ' + a.floor.name, true)
    r.onward?.()
  }
}

export function boarding(a, car, destination) {
  if (a.ride || a.nav.through || !car?.elevator || !a.floor.rooms.includes(car)) return false
  const options = stops(a.building, car)
  const from = options.findIndex((o) => o.floor === a.floor),
    to = options.findIndex((o) => o.floor === destination)
  if (to === from || to < 0 || from < 0) return false
  const target = a.nav.targets.get(car.id)
  if (!target) return false
  const e = car.elevator
  // Keep the eye and avatar clear of the moving leaves. From a
  // landing, take the same navigable path a manual walk would use.
  const depth = (e.x - a.p.x) * Math.sin(e.yaw) + (e.z - a.p.z) * Math.cos(e.yaw)
  const aboard = a.room === car && depth > 0.552
  return { from, to, target, aboard, destination: options[to] }
}

export function takeElevator(a, car, destination, prefs, note, notice, onward) {
  const ride = boarding(a, car, destination)
  if (!ride) return false
  const { from, to, target, aboard } = ride
  const fast = prefs.flat || prefs.reduced
  const start = () => {
    stopInside(a)
    a.p.speed = a.p.jump = a.p.vy = 0
    a.ride = {
      id: car.id,
      destination: ride.destination,
      onward,
      labels: car.elevator.labels,
      display: a.floor.label,
      from,
      to,
      time: 0,
      open: 1,
      delay: aboard ? 0.086 : 0.414,
      duration: 0.394 + Math.abs(destination.base - a.floor.base) * 0.102,
      turn: aboard ? null : target,
      stay: aboard || !fast,
    }
    if (fast) stepRide(a, 0, prefs, note, notice)
  }
  if (aboard || (fast && !onward)) start()
  else if (!walkToRoom(a, car.id, car.name, { point: () => target, finish: start })) return false
  return true
}

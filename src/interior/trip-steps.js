import { dist } from '../campus.js'
import { navigatorTo } from '../route.js'
import { populate, wayfinding } from './level.js'
import { insideThreshold, crossingPoint } from './portals.js'
import { boarding, takeElevator } from './rides.js'
import { navigation } from './walking.js'
import { visit, walkToRoom } from './visit.js'

export const lineLength = (line) => line.slice(1).reduce((n, p, i) => n + dist(p, line[i]), 0)
const coordinate = ({ x, z, seligLevel }) => (seligLevel == null ? { x, z } : { x, z, seligLevel })

// Keep the guide's working set bounded. A stair or a height sampler
// may close over its floor model, so release the render-only arrays on
// this private copy. Never strip the model in use by a visitor.
export function previewCache() {
  const floors = new Map(),
    paths = new Map()
  function level(floor, setup) {
    const known = floors.get(floor)
    floors.delete(floor)
    if (known && known.model.setup === setup) {
      floors.set(floor, known)
      return known
    }
    const model = populate(floor, undefined, setup)
    wayfinding(floor, model)
    // A route comparison can send several candidates along the same
    // corridor between two stairwells. Cache only the paths on this
    // guide's copy of this floor. A flight appends its own treads.
    const nav = navigation(model)
    const route = nav.route,
      lines = new Map()
    nav.route = (from, to) => {
      const key = [from.x, from.z, to.x, to.z].join(',')
      if (!lines.has(key)) {
        if (lines.size >= 64) lines.delete(lines.keys().next().value)
        lines.set(key, route(from, to))
      }
      return lines.get(key).slice()
    }
    const result = { model, nav }
    for (const key of [
      'pieces',
      'panels',
      'polygons',
      'lights',
      'shadows',
      'mirrors',
      'windows',
      'internalPanes',
      'seats',
      'walls',
    ])
      model[key] = []
    // Keep one complete main-campus building while comparing doors.
    // The Student Center spans five levels and Academic spans six.
    if (floors.size >= 6) floors.delete(floors.keys().next().value)
    floors.set(floor, result)
    return result
  }
  // Store the handful of ground polylines, not entire distance fields.
  function ground(goal) {
    let field
    return (origin) => {
      const key = [goal.x, goal.z, goal.seligLevel, origin.x, origin.z, origin.seligLevel].join(',')
      if (!paths.has(key)) {
        field ??= navigatorTo(goal)
        paths.set(key, field(origin).map(coordinate))
      }
      return paths.get(key)
    }
  }
  return { level, ground }
}

export function atEntrance(entry, cache) {
  const { building, floor, door } = entry
  const level = cache.level(floor)
  const { room } = building.rooms.get(door.from)
  return { ...level, building, floor, room, p: insideThreshold(entry, level.nav) }
}

export function* previewLegs(here, player, legs, prefs, cache = previewCache()) {
  if (!legs.length) return
  const steps = []
  let a = here && { ...here, p: { ...here.p }, ride: null, goal: null, trail: [] }
  let apron = player,
    prefix = []
  function land(b, roomId) {
    const { room, floor } = b.rooms.get(roomId)
    const setup = b === here?.building ? here.model.setup : undefined
    const level =
      floor === here?.floor
        ? { model: here.model, nav: here.nav.through?.original ?? here.nav }
        : cache.level(floor, setup)
    a = { ...level, building: b, floor, room, p: level.nav.targets.get(roomId) }
  }
  function record(kind, line, target, stairOnly = false) {
    steps.push({
      kind,
      stairOnly,
      floor: a?.floor,
      building: a?.building,
      setup: a?.model.setup,
      line: line.map(coordinate),
      distance: lineLength(line),
      target,
    })
  }
  for (const leg of legs) {
    if (leg.kind === 'outside') {
      const line = cache.ground(leg.apron)(apron)
      if (!line.length) return
      const entry = leg.entry
      const name = entry ? entry.building.short : leg.apron.name
      const first = line.findIndex((q) => q.seligLevel != null)
      if (first < 0) record('outside', line, name, entry?.door.stairOnly)
      else {
        // Separate the stacked part from the ground map. Both views
        // share their boundary point, with no doubled distance.
        let start = Math.max(0, first - 1)
        let last = line.length - 1
        while (last > first && line[last].seligLevel == null) last--
        const end = Math.min(line.length - 1, last + 1)
        if (lineLength(line.slice(0, start + 1)) < 0.75) start = 0
        if (start > 0) record('outside', line.slice(0, start + 1), 'Selig west stair')
        const climb = line.slice(start, end + 1)
        const at = entry?.door.seligLevel
        record('outside', climb, at ? name : 'the path', true)
        steps.at(-1).west = at ? entry.floor.label : 'path'
        if (end < line.length - 1) record('outside', line.slice(end), name, entry?.door.stairOnly)
      }
      if (!entry) continue
      yield
      land(entry.building, entry.door.from)
      a.p = insideThreshold(entry, a.nav)
      yield
      continue
    }
    const target = a.building.rooms.get(leg.room)
    for (const car of elevatorCandidates(a, target, prefs)) {
      const ride = boarding(a, car, target.floor)
      if (!ride) continue
      const line = ride.aboard ? [a.p] : a.nav.route(a.p, ride.target)
      if (!line.length) continue
      record('elevator', line, target.floor.label)
      land(a.building, ride.destination.room.id)
      const p = line.at(-1)
      if ((ride.aboard || !(prefs.flat || prefs.reduced)) && a.nav.open(p.x, p.z)) a.p = p
      yield
      break
    }
    for (let n = 0; ; n++) {
      if (n >= a.building.floors.length || !indoorLeg(a, leg)) return
      const line = [...prefix, a.p, ...a.trail]
      prefix = []
      const flight = a.goal.flight
      if (!flight) {
        record(leg.kind, line, leg.to?.short || target.room.name, leg.entry?.door.stairOnly)
        if (leg.entry?.door.seligLevel != null) steps.at(-1).west = leg.entry.floor.label
        break
      }
      // Show each side of the return landing on its actual level.
      const next = a.building.rooms.get(flight.to)
      const split = line.indexOf(flight.via?.[1] || flight.far)
      if (split < 0) return
      record('stairs', line.slice(0, split + 1), next.floor.label)
      prefix = line.slice(split, -1)
      yield
      land(a.building, flight.to)
      a.p = flight.leave
      yield
    }
    if (leg.kind === 'exit') {
      apron = leg.apron
      a = null
    } else if (leg.kind === 'link') {
      const origin = a.building.id + '/' + leg.room
      land(leg.to, leg.id)
      a.p = linkPosition(a, origin) || a.p
      yield
    }
  }
  return { legs, steps, distance: steps.reduce((sum, s) => sum + s.distance, 0) }
}

export function linkPosition(a, portal) {
  const gate = a.model.actions.find((s) => s.kind === 'link' && s.to === portal)
  if (!gate) return null
  const q = a.nav.closest(gate, 0.65)
  if (q) return { ...q, yaw: gate.yaw, pitch: 0.103 }
}
export function joinRooms(a, b, id) {
  const dest = visit(b, id, a)
  const point = linkPosition(dest, a.building.id + '/' + a.room.id)
  if (point) Object.assign(dest.p, point, { yaw: point.yaw + Math.PI, face: point.yaw + Math.PI })
  return dest
}
// From the car, or with the optional preference, travel on the
// same line as far as the destination floor. Continue the original
// leg through the room, bridge or street door once the doors reopen.
export function elevatorCandidates(a, target, prefs) {
  if (
    !prefs ||
    a.nav.through ||
    !target ||
    target.floor === a.floor ||
    !(prefs.elevators || a.room.elevator || target.room.elevator)
  )
    return []
  const wanted = target.room.elevator?.line
  const cars = a.floor.rooms.filter((r) => r.elevator && (wanted == null || r.elevator.line === wanted))
  const distance = (r) => (r === a.room ? 0 : Math.hypot(a.p.x - r.elevator.x, a.p.z - r.elevator.z))
  return cars.sort((l, r) => distance(l) - distance(r))
}
export function indoorLeg(a, step, name, finish, travel) {
  const target = a.building.rooms.get(step.room)
  for (const car of elevatorCandidates(a, target, travel?.prefs)) {
    const { prefs, note, notice } = travel
    const resume = () => {
      if (a.room === target.room && step.kind === 'room') return
      if (!indoorLeg(a, step, name, finish)) notice('Choose a new point on the floor guide.')
    }
    if (takeElevator(a, car, target.floor, prefs, note, notice, resume)) return true
  }
  if (step.kind === 'room') return walkToRoom(a, step.room, name)
  const point =
    step.kind === 'exit'
      ? (here) => crossingPoint(step.entry, 0, here.nav)
      : (here) => linkPosition(here, step.to.id + '/' + step.id)
  return walkToRoom(a, step.room, name, { point, finish })
}

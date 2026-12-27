import { dist } from '../campus.js'
import { navigatorTo } from '../route.js'
import { populate, wayfinding } from './level.js'
import { insideThreshold } from './portals.js'
import { boarding } from './rides.js'
import { elevatorCandidates, indoorLeg, linkPosition, prepareTrip } from './trips.js'
import { navigation } from './walking.js'

const length = (line) => line.slice(1).reduce((n, p, i) => n + dist(p, line[i]), 0)
const coordinate = ({ x, z }) => ({ x, z })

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
    const result = { model, nav: navigation(model) }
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
    if (floors.size >= 4) floors.delete(floors.keys().next().value)
    floors.set(floor, result)
    return result
  }
  // Store the handful of ground polylines, not entire distance fields.
  function ground(goal) {
    let field
    return (origin) => {
      const key = [goal.x, goal.z, origin.x, origin.z].join(',')
      if (!paths.has(key)) {
        field ??= navigatorTo(goal)
        paths.set(key, field(origin).map(coordinate))
      }
      return paths.get(key)
    }
  }
  return { level, ground }
}

// Follow the very same doors, stair turns and elevator choices used by
// indoorLeg. Between floors yield to the UI. Closing or changing the
// selection can abandon this generator without moving the avatar.
export function* previewTrip(here, player, building, id, prefs, cache = previewCache()) {
  const legs = yield* prepareTrip(here, player, building, id, cache.ground)
  return yield* previewLegs(here, player, legs, prefs, cache)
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
  function record(kind, line, target) {
    steps.push({
      kind,
      floor: a?.floor,
      building: a?.building,
      setup: a?.model.setup,
      line: line.map(coordinate),
      distance: length(line),
      target,
    })
  }
  for (const leg of legs) {
    if (leg.kind === 'outside') {
      const line = cache.ground(leg.apron)(apron)
      if (!line.length) return
      const entry = leg.entry
      record('outside', line, entry ? entry.building.short : leg.apron.name)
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
        record(leg.kind, line, leg.to?.short || target.room.name)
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

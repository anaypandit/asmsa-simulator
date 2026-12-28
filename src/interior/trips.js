import { dist } from '../campus.js'
import { buildingById } from './catalog.js'
import { entrances, threshold } from './portals.js'
import { canWalkTo } from './visit.js'
import { atEntrance, previewCache, previewLegs, lineLength } from './trip-steps.js'
export { indoorLeg, joinRooms } from './trip-steps.js'

const outdoor = (b) => b?.group === 'campus' || b?.group === 'survey'
const hall = buildingById('selig-hall'),
  chapel = buildingById('auditorium')

// An archive or a design has no route from the present-day grounds.
// When already viewing one of these buildings, its internal walks work
// independently. Both the gallery stair and the upper bridge remain walkable.
export function offersWalk(a, b, floor) {
  if (b === a?.building) return canWalkTo(a, floor)
  return (!a || outdoor(a.building)) && outdoor(b)
}

// Measure the walks on each side of the threshold separately. Two
// entrances a few metres apart in plan may be a full floor and a walk
// around the building apart indoors. Only a choice needs measurement.
function openings(b, prefs) {
  return entrances
    .filter((e) => e.building === b && !(prefs?.elevators && e.door.stairOnly))
    .map((entry) => ({ entry, apron: threshold(entry) }))
    .filter((g) => g.apron)
}
function exitStep(g) {
  return { kind: 'exit', ...g, room: g.entry.door.from }
}
function* chooseDoors(here, player, origin, building, before, after, prefs, cache) {
  const from = origin ? openings(origin, prefs) : [{ apron: player }]
  const to = openings(building, prefs)
  if (!to.length || !from.length) return
  const costs = new Map()
  if (from.length > 1)
    for (const g of from) {
      const path = yield* previewLegs(here, player, [...before, exitStep(g)], prefs, cache)
      costs.set(g, path?.distance ?? Infinity)
      yield
    }
  // Try the nearest plausible entrances first, and skip pairs whose
  // direct distance already exceeds a complete measured walk.
  const minimum = (g) => Math.min(...from.map((s) => (costs.get(s) ?? 0) + dist(s.apron, g.apron)))
  to.sort((a, b) => minimum(a) - minimum(b))
  let pair,
    score = Infinity
  for (const end of to) {
    if (minimum(end) >= score) continue
    let arrival = 0
    if (to.length > 1) {
      const a = atEntrance(end.entry, cache)
      yield
      const inside = yield* previewLegs(a, player, after, prefs, cache)
      if (!inside) continue
      arrival = inside.distance
    }
    const field = cache.ground(end.apron)
    for (const start of from) {
      const indoors = (costs.get(start) ?? 0) + arrival
      if (indoors + dist(start.apron, end.apron) >= score) continue
      const line = field(start.apron)
      if (!line.length) continue
      const cost = indoors + lineLength(line)
      if (cost >= score) continue
      pair = [start, end]
      score = cost
    }
    yield
  }
  return pair
}
function chapelLink(up, leaving) {
  const [a, b] = up ? ['balcony', 'bridge'] : ['nave', 'passage']
  return leaving ? { kind: 'link', room: a, to: hall, id: b } : { kind: 'link', room: b, to: chapel, id: a }
}
// Each leg ends at a real door or at the selected room. Keep poses
// and room IDs only. Routes on higher floors are calculated on arrival.
export function trip(a, player, b, id, prefs) {
  const journey = prepareTrip(a, player, b, id, prefs)
  let result = journey.next()
  while (!result.done) result = journey.next()
  return result.value
}
// Previews can yield between outdoor distance fields while the guide
// stays responsive. Walking without a preview uses the same decisions.
export function* prepareTrip(a, player, b, id, prefs = {}, cache = previewCache()) {
  const target = b.rooms.get(id)
  if (!target || !offersWalk(a, b, target.floor)) return []
  const last = { kind: 'room', room: id }
  if (a?.building === b) return [last]
  const legs = []
  let origin = a?.building,
    building = b,
    link = null
  if (a?.building === chapel && (a.floor.viewOf || b === hall)) {
    const step = chapelLink(!!a.floor.viewOf, true)
    legs.push(step)
    origin = hall
  }
  if (b === chapel && (target.floor.viewOf || origin === hall)) {
    link = chapelLink(!!target.floor.viewOf, false)
    building = hall
  }
  if (origin !== building) {
    const pair = yield* chooseDoors(
      a,
      player,
      origin,
      building,
      legs,
      link ? [link, last] : [last],
      prefs,
      cache,
    )
    if (!pair) return []
    const [from, to] = pair
    if (from.entry) legs.push(exitStep(from))
    legs.push({ kind: 'outside', ...to })
  }
  if (link) legs.push(link)
  legs.push(last)
  return legs
}
